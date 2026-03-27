# X2Many Search & Pager Widget

## Overview
Enhanced widget for X2Many fields (One2many and Many2many) that integrates Odoo's standard SearchBar component with always-visible pager functionality.

## Features

### Odoo Standard SearchBar Integration
- Full text search with autocomplete suggestions
- "Add a custom filter" dialog for building complex domain filters
- Searches across name, display_name, and other char/text fields
- Professional Odoo UI/UX

### Always Visible Pager
- Pager displays when count > 0 (not just when count > 40)
- Shows accurate filtered count
- Better user experience for smaller datasets

### Search Across ALL Records
- Automatically loads all records if count exceeds page limit
- No need to paginate to find records
- Filters work together (AND logic)

## Usage

In your XML view, use the widget attribute:

```xml
<field name="order_line" widget="x2many_enhanced">
    <list>
        <field name="product_id"/>
        <field name="product_uom_qty"/>
        <field name="price_unit"/>
        <field name="price_subtotal"/>
    </list>
</field>
```

Or for many2many:

```xml
<field name="tag_ids" widget="x2many_enhanced">
    <list>
        <field name="name"/>
        <field name="color"/>
    </list>
</field>
```

## How It Works

1. **On Load**: If record count > page limit, widget loads ALL records
2. **Search**: Type in SearchBar to filter records by text
3. **Custom Filters**: Click "Add a custom filter" to build domain filters
4. **Clear**: Click X button to clear all filters
5. **Pager**: Navigate through filtered results with accurate count

## Installation

1. Copy this module to your addons directory
2. Update the app list:
3. Install "X2Many Search & Pager Widget" or from terminal `odoo-bin -i sa_x2many_search_pager -d your_database`
4. Use `widget="x2many_enhanced"` in your field definitions

## Technical Details

- **Extends**: `X2ManyField` component from `@web/views/fields/x2many/x2many_field`
- **Widget name**: `x2many_enhanced`
- **Supported types**: one2many, many2many
- **Components used**: 
  - SearchBar from `@web/search/search_bar/search_bar`
  - SearchModel from `@web/search/search_model`
- **Framework**: OWL (Odoo Web Library)
- **No core modifications**: Clean component inheritance

## Performance Considerations

- For large datasets (>1000 records), initial load may take a moment
- Consider using standard widget for very large datasets (>5000 records)

## Author
Safi Ibrahim

## License
LGPL-3

---

## 💝 Support Me

If you find this module helpful, consider supporting my work:

### Cryptocurrency (USDT)
**Binance ID:** `1121621046`

**USDT Address (BEP20):** `0x0863eaf841d80e0b67c5eddba70aa0f51290729b`  
**Network:** BSC/BNB Smart Chain

⚠️ **Important:** Only send USDT via BEP20 network

### ShamCash (Syria)
**E-Wallet ID:** `dae95d40331d60620617b3e74d0b0a16`

Your support helps me continue developing and maintaining open-source Odoo modules. Thank you! 🙏
