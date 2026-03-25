{
    'name': 'Sale Order Line Search & Pager',
    'version': '19.0.1.0.0',
    'category': 'Sales',
    'summary': 'Enhanced sale order lines with SearchBar and always-visible pager',
    'description': """
        Applies the x2many_enhanced widget to sale order lines providing:
        - Odoo standard SearchBar with text search and custom filters
        - Always visible pager (shows when count > 0)
        - Search across ALL order lines, not just current page
        
        This module automatically applies the enhanced widget to the order_line
        field in sale.order form view.
    """,
    'author': 'Safi Ibrahim',
    'depends': ['sale', 'sa_x2many_search_pager'],
    'data': [
        'views/sale_order_views.xml',
    ],
    'installable': True,
    'auto_install': False,
    'license': 'LGPL-3',
}
