from flask import Blueprint, request, jsonify, session
from src.models.pharmacy import db, User, Staff, Sale, SaleItem, Return, ReturnItem, Batch, Product
from datetime import datetime, date
import uuid

sales_bp = Blueprint('sales', __name__)

def require_auth():
    if 'user_id' not in session:
        return False
    return True

def generate_invoice_number():
    return f"INV{datetime.now().strftime('%Y%m%d')}{str(uuid.uuid4())[:6].upper()}"

def generate_return_number():
    return f"RET{datetime.now().strftime('%Y%m%d')}{str(uuid.uuid4())[:6].upper()}"

# Sales routes
@sales_bp.route('/sales', methods=['GET'])
def get_sales():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        search = request.args.get('search', '')
        date_from = request.args.get('date_from')
        date_to = request.args.get('date_to')
        
        query = Sale.query
        
        if search:
            query = query.filter(
                (Sale.invoice_no.contains(search)) |
                (Sale.customer_name.contains(search))
            )
        
        if date_from:
            query = query.filter(Sale.sale_date >= datetime.strptime(date_from, '%Y-%m-%d'))
        
        if date_to:
            query = query.filter(Sale.sale_date <= datetime.strptime(date_to + ' 23:59:59', '%Y-%m-%d %H:%M:%S'))
        
        sales = query.order_by(Sale.sale_date.desc()).paginate(page=page, per_page=per_page, error_out=False)
        
        return jsonify({
            'sales': [sale.to_dict() for sale in sales.items],
            'total': sales.total,
            'pages': sales.pages,
            'current_page': page
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@sales_bp.route('/sales/<int:sale_id>', methods=['GET'])
def get_sale(sale_id):
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        sale = Sale.query.get(sale_id)
        if not sale:
            return jsonify({'error': 'Sale not found'}), 404
        
        sale_data = sale.to_dict()
        sale_data['items'] = [item.to_dict() for item in sale.items]
        
        return jsonify(sale_data), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@sales_bp.route('/sales', methods=['POST'])
def create_sale():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        # Get current user's staff profile
        current_user = User.query.get(session['user_id'])
        if not current_user or not current_user.staff_profile:
            return jsonify({'error': 'Staff profile not found'}), 404
        
        staff = current_user.staff_profile[0]
        data = request.get_json()
        
        customer_name = data.get('customer_name')
        customer_phone = data.get('customer_phone')
        items = data.get('items', [])
        discount = data.get('discount', 0)
        tax = data.get('tax', 0)
        payment_method = data.get('payment_method', 'cash')
        
        if not items:
            return jsonify({'error': 'Sale items are required'}), 400
        
        # Calculate total amount
        total_amount = 0
        sale_items = []
        
        for item_data in items:
            batch_id = item_data.get('batch_id')
            quantity = item_data.get('quantity')
            
            if not batch_id or not quantity:
                return jsonify({'error': 'Batch ID and quantity are required for each item'}), 400
            
            batch = Batch.query.get(batch_id)
            if not batch:
                return jsonify({'error': f'Batch {batch_id} not found'}), 404
            
            if batch.remaining_quantity < quantity:
                return jsonify({'error': f'Insufficient stock for batch {batch.batch_no}'}), 400
            
            unit_price = batch.sell_price
            total_price = unit_price * quantity
            total_amount += total_price
            
            sale_items.append({
                'batch': batch,
                'quantity': quantity,
                'unit_price': unit_price,
                'total_price': total_price
            })
        
        # Apply discount and tax
        discounted_amount = total_amount - discount
        final_amount = discounted_amount + tax
        
        # Create sale record
        invoice_no = generate_invoice_number()
        sale = Sale(
            invoice_no=invoice_no,
            customer_name=customer_name,
            customer_phone=customer_phone,
            staff_id=staff.id,
            total_amount=total_amount,
            discount=discount,
            tax=tax,
            final_amount=final_amount,
            payment_method=payment_method
        )
        db.session.add(sale)
        db.session.flush()  # Get the sale ID
        
        # Create sale items and update inventory
        for item_data in sale_items:
            batch = item_data['batch']
            quantity = item_data['quantity']
            
            sale_item = SaleItem(
                sale_id=sale.id,
                batch_id=batch.id,
                quantity=quantity,
                unit_price=item_data['unit_price'],
                total_price=item_data['total_price']
            )
            db.session.add(sale_item)
            
            # Update batch and product quantities
            batch.remaining_quantity -= quantity
            batch.product.remaining_quantity -= quantity
        
        db.session.commit()
        
        return jsonify({
            'message': 'Sale created successfully',
            'sale': sale.to_dict(),
            'invoice_no': invoice_no
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Returns routes
@sales_bp.route('/returns', methods=['GET'])
def get_returns():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        search = request.args.get('search', '')
        date_from = request.args.get('date_from')
        date_to = request.args.get('date_to')
        
        query = Return.query
        
        if search:
            query = query.filter(Return.return_no.contains(search))
        
        if date_from:
            query = query.filter(Return.return_date >= datetime.strptime(date_from, '%Y-%m-%d'))
        
        if date_to:
            query = query.filter(Return.return_date <= datetime.strptime(date_to + ' 23:59:59', '%Y-%m-%d %H:%M:%S'))
        
        returns = query.order_by(Return.return_date.desc()).paginate(page=page, per_page=per_page, error_out=False)
        
        return jsonify({
            'returns': [ret.to_dict() for ret in returns.items],
            'total': returns.total,
            'pages': returns.pages,
            'current_page': page
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@sales_bp.route('/returns/<int:return_id>', methods=['GET'])
def get_return(return_id):
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        return_record = Return.query.get(return_id)
        if not return_record:
            return jsonify({'error': 'Return not found'}), 404
        
        return_data = return_record.to_dict()
        return_data['items'] = [item.to_dict() for item in return_record.items]
        
        return jsonify(return_data), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@sales_bp.route('/returns', methods=['POST'])
def create_return():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        # Get current user's staff profile
        current_user = User.query.get(session['user_id'])
        if not current_user or not current_user.staff_profile:
            return jsonify({'error': 'Staff profile not found'}), 404
        
        staff = current_user.staff_profile[0]
        data = request.get_json()
        
        sale_id = data.get('sale_id')
        reason = data.get('reason')
        items = data.get('items', [])
        
        if not sale_id or not items:
            return jsonify({'error': 'Sale ID and return items are required'}), 400
        
        sale = Sale.query.get(sale_id)
        if not sale:
            return jsonify({'error': 'Sale not found'}), 404
        
        # Calculate total return amount
        total_amount = 0
        return_items = []
        
        for item_data in items:
            sale_item_id = item_data.get('sale_item_id')
            quantity = item_data.get('quantity')
            
            if not sale_item_id or not quantity:
                return jsonify({'error': 'Sale item ID and quantity are required for each return item'}), 400
            
            sale_item = SaleItem.query.get(sale_item_id)
            if not sale_item or sale_item.sale_id != sale_id:
                return jsonify({'error': f'Sale item {sale_item_id} not found or does not belong to this sale'}), 404
            
            if quantity > sale_item.quantity:
                return jsonify({'error': f'Return quantity cannot exceed sold quantity for item {sale_item_id}'}), 400
            
            unit_price = sale_item.unit_price
            total_price = unit_price * quantity
            total_amount += total_price
            
            return_items.append({
                'sale_item': sale_item,
                'quantity': quantity,
                'unit_price': unit_price,
                'total_price': total_price
            })
        
        # Create return record
        return_no = generate_return_number()
        return_record = Return(
            return_no=return_no,
            sale_id=sale_id,
            staff_id=staff.id,
            reason=reason,
            total_amount=total_amount
        )
        db.session.add(return_record)
        db.session.flush()  # Get the return ID
        
        # Create return items and update inventory
        for item_data in return_items:
            sale_item = item_data['sale_item']
            quantity = item_data['quantity']
            
            return_item = ReturnItem(
                return_id=return_record.id,
                sale_item_id=sale_item.id,
                quantity=quantity,
                unit_price=item_data['unit_price'],
                total_price=item_data['total_price']
            )
            db.session.add(return_item)
            
            # Update batch and product quantities
            batch = sale_item.batch
            batch.remaining_quantity += quantity
            batch.product.remaining_quantity += quantity
        
        db.session.commit()
        
        return jsonify({
            'message': 'Return created successfully',
            'return': return_record.to_dict(),
            'return_no': return_no
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Sales history and analytics
@sales_bp.route('/sales/history', methods=['GET'])
def get_sales_history():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        date_from = request.args.get('date_from')
        date_to = request.args.get('date_to')
        staff_id = request.args.get('staff_id')
        
        query = Sale.query
        
        if date_from:
            query = query.filter(Sale.sale_date >= datetime.strptime(date_from, '%Y-%m-%d'))
        
        if date_to:
            query = query.filter(Sale.sale_date <= datetime.strptime(date_to + ' 23:59:59', '%Y-%m-%d %H:%M:%S'))
        
        if staff_id:
            query = query.filter(Sale.staff_id == staff_id)
        
        sales = query.order_by(Sale.sale_date.desc()).all()
        
        # Calculate summary statistics
        total_sales = len(sales)
        total_revenue = sum(sale.final_amount for sale in sales)
        total_discount = sum(sale.discount for sale in sales)
        total_tax = sum(sale.tax for sale in sales)
        
        return jsonify({
            'sales': [sale.to_dict() for sale in sales],
            'summary': {
                'total_sales': total_sales,
                'total_revenue': total_revenue,
                'total_discount': total_discount,
                'total_tax': total_tax
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@sales_bp.route('/returns/history', methods=['GET'])
def get_returns_history():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        date_from = request.args.get('date_from')
        date_to = request.args.get('date_to')
        staff_id = request.args.get('staff_id')
        
        query = Return.query
        
        if date_from:
            query = query.filter(Return.return_date >= datetime.strptime(date_from, '%Y-%m-%d'))
        
        if date_to:
            query = query.filter(Return.return_date <= datetime.strptime(date_to + ' 23:59:59', '%Y-%m-%d %H:%M:%S'))
        
        if staff_id:
            query = query.filter(Return.staff_id == staff_id)
        
        returns = query.order_by(Return.return_date.desc()).all()
        
        # Calculate summary statistics
        total_returns = len(returns)
        total_return_amount = sum(ret.total_amount for ret in returns)
        
        return jsonify({
            'returns': [ret.to_dict() for ret in returns],
            'summary': {
                'total_returns': total_returns,
                'total_return_amount': total_return_amount
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Get available batches for sale
@sales_bp.route('/batches/available', methods=['GET'])
def get_available_batches():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        search = request.args.get('search', '')
        
        query = Batch.query.filter(Batch.remaining_quantity > 0)
        
        if search:
            query = query.join(Product).filter(
                (Product.name.contains(search)) |
                (Product.brand_name.contains(search)) |
                (Batch.batch_no.contains(search))
            )
        
        batches = query.all()
        
        return jsonify({
            'batches': [batch.to_dict() for batch in batches]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Get sale items for return
@sales_bp.route('/sales/<int:sale_id>/items', methods=['GET'])
def get_sale_items(sale_id):
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        sale = Sale.query.get(sale_id)
        if not sale:
            return jsonify({'error': 'Sale not found'}), 404
        
        return jsonify({
            'sale': sale.to_dict(),
            'items': [item.to_dict() for item in sale.items]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

