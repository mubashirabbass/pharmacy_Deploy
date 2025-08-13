from flask import Blueprint, request, jsonify, session
from src.models.pharmacy import db, Sale, Product, Batch, Staff, User
from datetime import datetime, date, timedelta
from sqlalchemy import func, and_

dashboard_bp = Blueprint('dashboard', __name__)

def require_auth():
    if 'user_id' not in session:
        return False
    return True

@dashboard_bp.route('/overview', methods=['GET'])
def get_dashboard_overview():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        today = date.today()
        start_of_month = today.replace(day=1)
        
        # Today's sales
        today_sales = Sale.query.filter(
            func.date(Sale.sale_date) == today
        ).all()
        
        today_revenue = sum(sale.final_amount for sale in today_sales)
        today_sales_count = len(today_sales)
        
        # Monthly revenue
        monthly_sales = Sale.query.filter(
            Sale.sale_date >= start_of_month
        ).all()
        
        monthly_revenue = sum(sale.final_amount for sale in monthly_sales)
        monthly_sales_count = len(monthly_sales)
        
        # Total products
        total_products = Product.query.count()
        medical_products = Product.query.filter(Product.is_medical == True).count()
        non_medical_products = Product.query.filter(Product.is_medical == False).count()
        
        # Low stock products (remaining quantity < 10)
        low_stock_products = Product.query.filter(Product.remaining_quantity < 10).all()
        
        # Expired batches
        expired_batches = Batch.query.filter(
            and_(Batch.expire_date < today, Batch.remaining_quantity > 0)
        ).all()
        
        # Near expiry batches (expiring in next 30 days)
        near_expiry_date = today + timedelta(days=30)
        near_expiry_batches = Batch.query.filter(
            and_(
                Batch.expire_date <= near_expiry_date,
                Batch.expire_date >= today,
                Batch.remaining_quantity > 0
            )
        ).all()
        
        # Total staff
        total_staff = Staff.query.count()
        active_staff = Staff.query.join(User).filter(User.is_active == True).count()
        
        return jsonify({
            'today_sales': {
                'count': today_sales_count,
                'revenue': today_revenue
            },
            'monthly_sales': {
                'count': monthly_sales_count,
                'revenue': monthly_revenue
            },
            'products': {
                'total': total_products,
                'medical': medical_products,
                'non_medical': non_medical_products
            },
            'inventory_alerts': {
                'low_stock': len(low_stock_products),
                'expired': len(expired_batches),
                'near_expiry': len(near_expiry_batches)
            },
            'staff': {
                'total': total_staff,
                'active': active_staff
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@dashboard_bp.route('/sales-analytics', methods=['GET'])
def get_sales_analytics():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        days = request.args.get('days', 30, type=int)
        start_date = date.today() - timedelta(days=days)
        
        # Daily sales for the period
        daily_sales = db.session.query(
            func.date(Sale.sale_date).label('date'),
            func.count(Sale.id).label('count'),
            func.sum(Sale.final_amount).label('revenue')
        ).filter(
            Sale.sale_date >= start_date
        ).group_by(
            func.date(Sale.sale_date)
        ).order_by(
            func.date(Sale.sale_date)
        ).all()
        
        # Top selling products
        top_products = db.session.query(
            Product.name,
            Product.brand_name,
            func.sum(SaleItem.quantity).label('total_sold'),
            func.sum(SaleItem.total_price).label('total_revenue')
        ).join(
            Batch, Product.id == Batch.product_id
        ).join(
            SaleItem, Batch.id == SaleItem.batch_id
        ).join(
            Sale, SaleItem.sale_id == Sale.id
        ).filter(
            Sale.sale_date >= start_date
        ).group_by(
            Product.id
        ).order_by(
            func.sum(SaleItem.quantity).desc()
        ).limit(10).all()
        
        # Sales by staff
        staff_sales = db.session.query(
            User.full_name,
            func.count(Sale.id).label('sales_count'),
            func.sum(Sale.final_amount).label('total_revenue')
        ).join(
            Staff, User.id == Staff.user_id
        ).join(
            Sale, Staff.id == Sale.staff_id
        ).filter(
            Sale.sale_date >= start_date
        ).group_by(
            Staff.id
        ).order_by(
            func.sum(Sale.final_amount).desc()
        ).all()
        
        return jsonify({
            'daily_sales': [{
                'date': str(record.date),
                'count': record.count,
                'revenue': float(record.revenue) if record.revenue else 0
            } for record in daily_sales],
            'top_products': [{
                'name': record.name,
                'brand_name': record.brand_name,
                'total_sold': record.total_sold,
                'total_revenue': float(record.total_revenue) if record.total_revenue else 0
            } for record in top_products],
            'staff_performance': [{
                'staff_name': record.full_name,
                'sales_count': record.sales_count,
                'total_revenue': float(record.total_revenue) if record.total_revenue else 0
            } for record in staff_sales]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@dashboard_bp.route('/inventory-alerts', methods=['GET'])
def get_inventory_alerts():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        today = date.today()
        
        # Low stock products
        low_stock_threshold = request.args.get('low_stock_threshold', 10, type=int)
        low_stock_products = Product.query.filter(
            Product.remaining_quantity < low_stock_threshold
        ).all()
        
        # Out of stock products
        out_of_stock_products = Product.query.filter(
            Product.remaining_quantity == 0
        ).all()
        
        # Expired batches
        expired_batches = Batch.query.filter(
            and_(Batch.expire_date < today, Batch.remaining_quantity > 0)
        ).all()
        
        # Near expiry batches
        expiry_days = request.args.get('expiry_days', 30, type=int)
        near_expiry_date = today + timedelta(days=expiry_days)
        near_expiry_batches = Batch.query.filter(
            and_(
                Batch.expire_date <= near_expiry_date,
                Batch.expire_date >= today,
                Batch.remaining_quantity > 0
            )
        ).all()
        
        return jsonify({
            'low_stock_products': [product.to_dict() for product in low_stock_products],
            'out_of_stock_products': [product.to_dict() for product in out_of_stock_products],
            'expired_batches': [batch.to_dict() for batch in expired_batches],
            'near_expiry_batches': [batch.to_dict() for batch in near_expiry_batches]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@dashboard_bp.route('/financial-summary', methods=['GET'])
def get_financial_summary():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        period = request.args.get('period', 'monthly')  # daily, weekly, monthly, yearly
        
        today = date.today()
        
        if period == 'daily':
            start_date = today
        elif period == 'weekly':
            start_date = today - timedelta(days=7)
        elif period == 'monthly':
            start_date = today.replace(day=1)
        else:  # yearly
            start_date = today.replace(month=1, day=1)
        
        # Sales summary
        sales = Sale.query.filter(Sale.sale_date >= start_date).all()
        
        total_sales = len(sales)
        gross_revenue = sum(sale.total_amount for sale in sales)
        total_discount = sum(sale.discount for sale in sales)
        total_tax = sum(sale.tax for sale in sales)
        net_revenue = sum(sale.final_amount for sale in sales)
        
        # Calculate cost of goods sold (COGS)
        from src.models.pharmacy import SaleItem
        sale_items = db.session.query(SaleItem).join(Sale).filter(
            Sale.sale_date >= start_date
        ).all()
        
        cogs = 0
        for item in sale_items:
            cogs += item.batch.cost_price * item.quantity
        
        gross_profit = net_revenue - cogs
        profit_margin = (gross_profit / net_revenue * 100) if net_revenue > 0 else 0
        
        # Average sale value
        avg_sale_value = net_revenue / total_sales if total_sales > 0 else 0
        
        return jsonify({
            'period': period,
            'start_date': str(start_date),
            'end_date': str(today),
            'total_sales': total_sales,
            'gross_revenue': gross_revenue,
            'total_discount': total_discount,
            'total_tax': total_tax,
            'net_revenue': net_revenue,
            'cost_of_goods_sold': cogs,
            'gross_profit': gross_profit,
            'profit_margin': round(profit_margin, 2),
            'average_sale_value': round(avg_sale_value, 2)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@dashboard_bp.route('/recent-activities', methods=['GET'])
def get_recent_activities():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        limit = request.args.get('limit', 10, type=int)
        
        # Recent sales
        recent_sales = Sale.query.order_by(Sale.sale_date.desc()).limit(limit).all()
        
        # Recent batches added
        recent_batches = Batch.query.order_by(Batch.created_at.desc()).limit(limit).all()
        
        # Recent products added
        recent_products = Product.query.order_by(Product.created_at.desc()).limit(limit).all()
        
        return jsonify({
            'recent_sales': [sale.to_dict() for sale in recent_sales],
            'recent_batches': [batch.to_dict() for batch in recent_batches],
            'recent_products': [product.to_dict() for product in recent_products]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

