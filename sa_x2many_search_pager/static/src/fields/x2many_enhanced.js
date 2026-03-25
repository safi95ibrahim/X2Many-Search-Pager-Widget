import { registry } from "@web/core/registry";
import { X2ManyField } from "@web/views/fields/x2many/x2many_field";
import { SearchBar } from "@web/search/search_bar/search_bar";
import { SearchModel } from "@web/search/search_model";
import { useState, onWillStart, onMounted, onWillUpdateProps, useSubEnv } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";

export class X2ManyEnhanced extends X2ManyField {
    static template = "sa_x2many_search_pager.X2ManyEnhanced";
    static components = {
        ...X2ManyField.components,
        SearchBar,
    };

    setup() {
        super.setup();
        
        this.orm = useService("orm");
        this.fieldService = useService("field");
        this.viewService = useService("view");
        this.dialogService = useService("dialog");
        this.treeProcessorService = useService("tree_processor");
        
        this.searchState = useState({
            query: "",
            domain: [],
        });
        
        this.allRecords = [];
        this.searchModelDomain = [];
        
        // Create SearchModel synchronously with minimal config
        const services = {
            field: this.fieldService,
            orm: this.orm,
            view: this.viewService,
            dialog: this.dialogService,
            treeProcessor: this.treeProcessorService,
        };
        
        this.searchModel = new SearchModel(this.env, services, {});
        
        // Inject searchModel into environment immediately
        useSubEnv({
            searchModel: this.searchModel,
        });
        
        onWillStart(async () => {
            await this.loadAllRecords();
            // Load SearchModel configuration
            await this.loadSearchModel();
        });
        
        onWillUpdateProps(async (nextProps) => {
            // When navigating to a different record, reload all records
            if (nextProps.record !== this.props.record) {
                // Clear search state when changing records
                this.searchState.query = "";
                this.searchState.domain = [];
                this.searchModelDomain = [];
                if (this.searchModel) {
                    this.searchModel.query = [];
                }
            }
        });
        
        onMounted(() => {
            // Listen to search model changes after mounting
            this.searchModel.addEventListener("update", () => {
                this.onSearchModelUpdate();
            });
        });
    }

    async loadAllRecords() {
        // Load all records if count exceeds limit
        if (this.list.count > this.list.limit) {
            await this.list.load({ limit: this.list.count, offset: 0 });
        }
        this.allRecords = [...this.list.records];
    }

    async loadSearchModel() {
        const resModel = this.list.resModel;
        const fields = this.props.relatedFields || {};
        
        // Build search items for searchable fields
        // Priority: name, display_name, then other char/text fields
        const searchableFields = [];
        const fieldNames = Object.keys(fields);
        
        // Add name field first if it exists
        if (fieldNames.includes('name')) {
            searchableFields.push('name');
        }
        // Add display_name if it exists and not already added
        if (fieldNames.includes('display_name') && !searchableFields.includes('display_name')) {
            searchableFields.push('display_name');
        }
        // Add other searchable char/text fields
        for (const [fieldName, field] of Object.entries(fields)) {
            if (!searchableFields.includes(fieldName) && 
                ['char', 'text'].includes(field.type) && 
                field.searchable !== false) {
                searchableFields.push(fieldName);
            }
        }
        
        // Build search view arch with searchable fields
        let searchViewArch = '<search>';
        for (const fieldName of searchableFields.slice(0, 5)) { // Limit to first 5 fields
            searchViewArch += `<field name="${fieldName}"/>`;
        }
        searchViewArch += '</search>';
        
        // Create search model configuration
        const config = {
            resModel: resModel,
            searchViewArch: searchViewArch,
            searchViewFields: fields,
            searchViewId: false,
            irFilters: [],
            context: this.props.context || {},
            domain: [],
            groupBy: [],
            orderBy: [],
            searchMenuTypes: [],
            display: { searchPanel: false },
        };
        
        // Load the search model with config
        await this.searchModel.load(config);
    }

    onSearchModelUpdate() {
        // Extract search query from SearchModel
        // SearchModel.query is an array of query items, we need to extract the text
        let queryText = "";
        
        if (this.searchModel.query && Array.isArray(this.searchModel.query)) {
            // Extract text from query items
            for (const item of this.searchModel.query) {
                if (item.searchItemId && item.label) {
                    queryText += item.label + " ";
                }
            }
            queryText = queryText.trim();
        }
        
        // Update search state with query text
        this.searchState.query = queryText;
        
        // Extract domain from SearchModel and merge with custom domain
        if (this.searchModel.domain && Array.isArray(this.searchModel.domain)) {
            // Store SearchModel domain separately so we can merge it with custom filters
            this.searchModelDomain = this.searchModel.domain;
        } else {
            this.searchModelDomain = [];
        }
        
        // Trigger re-render to apply filters
        this.render();
    }

    get showPager() {
        return this.props.record.data[this.props.name].count > 0;
    }

    get showSearch() {
        return this.props.record.data[this.props.name].count > 0;
    }

    get pagerProps() {
        // Update allRecords if needed (same logic as rendererProps)
        if (this.list.records.length !== this.allRecords.length || 
            (this.list.records.length > 0 && this.list.records[0] !== this.allRecords[0])) {
            
            if (this.list.count > this.list.limit && this.list.records.length < this.list.count) {
                // Can't await here, but trigger the load
                this.list.load({ limit: this.list.count, offset: 0 }).then(() => {
                    this.allRecords = [...this.list.records];
                    this.render();
                });
            } else {
                this.allRecords = [...this.list.records];
            }
        }
        
        const props = super.pagerProps;
        const filteredRecords = this.getFilteredRecords();
        
        // Override the pager props to show filtered count
        return {
            ...props,
            offset: props.offset,
            limit: props.limit,
            total: filteredRecords.length,
            onUpdate: props.onUpdate,
        };
    }

    get rendererProps() {
        const props = super.rendererProps;
        
        // Update allRecords whenever rendererProps is accessed
        // This ensures we have the latest records when navigating between records
        if (this.list.records.length !== this.allRecords.length || 
            (this.list.records.length > 0 && this.list.records[0] !== this.allRecords[0])) {
            
            // Reload all records synchronously
            if (this.list.count > this.list.limit && this.list.records.length < this.list.count) {
                // Can't await here, but trigger the load
                this.list.load({ limit: this.list.count, offset: 0 }).then(() => {
                    this.allRecords = [...this.list.records];
                    this.render();
                });
            } else {
                this.allRecords = [...this.list.records];
            }
        }
        
        const filteredRecords = this.getFilteredRecords();
        
        if (filteredRecords.length !== this.allRecords.length) {
            const originalList = props.list;
            props.list = new Proxy(originalList, {
                get(target, prop) {
                    if (prop === 'records') return filteredRecords;
                    if (prop === 'count') return filteredRecords.length;
                    return target[prop];
                }
            });
        }
        return props;
    }

    getFilteredRecords() {
        let records = [...this.allRecords];
        
        // Apply text search from SearchBar
        if (this.searchState.query && typeof this.searchState.query === 'string' && this.searchState.query.length > 0) {
            const term = this.searchState.query.toLowerCase();
            records = records.filter(r => this.matchesSearch(r, term));
        }
        
        // Apply SearchModel domain filters (from custom filter dialog)
        if (this.searchModelDomain && this.searchModelDomain.length > 0) {
            records = records.filter(record => this.matchesDomain(record, this.searchModelDomain));
        }
        
        // Apply custom domain filters (from dropdown)
        if (this.searchState.domain && this.searchState.domain.length > 0) {
            records = records.filter(record => this.matchesDomain(record, this.searchState.domain));
        }
        
        return records;
    }

    matchesDomain(record, domain) {
        for (const item of domain) {
            if (typeof item === 'string') continue;
            
            if (Array.isArray(item) && item.length === 3) {
                const [field, operator, value] = item;
                const recordValue = record.data[field];
                
                let matches = false;
                switch (operator) {
                    case '=':
                        matches = recordValue === value;
                        break;
                    case '!=':
                        matches = recordValue !== value;
                        break;
                    case 'ilike':
                    case 'like':
                        matches = String(recordValue || '').toLowerCase().includes(String(value || '').toLowerCase());
                        break;
                    case '>':
                        matches = recordValue > value;
                        break;
                    case '<':
                        matches = recordValue < value;
                        break;
                    case '>=':
                        matches = recordValue >= value;
                        break;
                    case '<=':
                        matches = recordValue <= value;
                        break;
                    case 'in':
                        matches = Array.isArray(value) && value.includes(recordValue);
                        break;
                    case 'not in':
                        matches = Array.isArray(value) && !value.includes(recordValue);
                        break;
                    default:
                        matches = true;
                }
                
                if (!matches) return false;
            }
        }
        return true;
    }

    matchesSearch(record, searchTerm) {
        const fields = this.props.relatedFields || {};
        
        for (const [fieldName, field] of Object.entries(fields)) {
            const value = record.data[fieldName];
            if (!value) continue;
            
            if (['char', 'text', 'html'].includes(field.type)) {
                if (String(value).toLowerCase().includes(searchTerm)) return true;
            } else if (field.type === 'many2one') {
                if (value.display_name?.toLowerCase().includes(searchTerm)) return true;
            } else if (['integer', 'float', 'monetary'].includes(field.type)) {
                if (String(value).includes(searchTerm)) return true;
            }
        }
        return false;
    }

    clearSearch() {
        this.searchState.query = "";
        this.searchState.domain = [];
        this.searchModelDomain = [];
        
        // Clear SearchModel query
        if (this.searchModel) {
            this.searchModel.query = [];
            this.searchModel._notify();
        }
        
        this.render();
    }
}

export const x2manyEnhanced = {
    component: X2ManyEnhanced,
    displayName: "X2Many Search & Pager",
    supportedTypes: ["one2many", "many2many"],
    useSubView: true,
    extractProps: ({ attrs, relatedFields, viewMode, views, widget, options, string }, dynamicInfo) => {
        const props = {
            addLabel: attrs["add-label"],
            context: dynamicInfo.context,
            domain: dynamicInfo.domain,
            crudOptions: options,
            string,
        };
        if (viewMode) {
            props.views = views;
            props.viewMode = viewMode;
            props.relatedFields = relatedFields;
        }
        if (widget) {
            props.widget = widget;
        }
        return props;
    },
};

registry.category("fields").add("x2many_enhanced", x2manyEnhanced);
