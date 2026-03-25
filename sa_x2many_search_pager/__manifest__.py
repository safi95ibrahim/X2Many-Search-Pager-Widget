{
    'name': 'X2Many Search & Pager Widget',
    'version': '19.0.1.0.0',
    'category': 'Technical',
    'summary': 'X2Many widget with Odoo SearchBar integration and always-visible pager',
    'description': """
        Enhanced widget for X2Many fields (one2many/many2many) that provides:
        - Odoo standard SearchBar with text search and custom filter dialog
        - Always visible pager (shows when count > 0, not just > 40)
        - Search across ALL records, not just current page
        - Accurate filtered count in pager
        
        Usage: widget="x2many_enhanced"
        
        The widget automatically loads all records if count exceeds the limit,
        allowing you to search and filter across all records.
    """,
    'author': 'Safi Ibrahim',
    'depends': ['web'],
    'assets': {
        'web.assets_backend': [
            'sa_x2many_search_pager/static/src/fields/**/*.js',
            'sa_x2many_search_pager/static/src/fields/**/*.xml',
        ],
    },
    'installable': True,
    'auto_install': False,
    'license': 'LGPL-3',
}
