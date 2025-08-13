from flask import Blueprint, request, jsonify, session
from src.models.pharmacy import db, Category, Manufacturer, Formula, Supplier, Product, Batch
from datetime import datetime

inventory_bp = Blueprint('inventory', __name__)

def require_auth():
    if 'user_id' not in session:
        return False
    return True

# Categories routes
@inventory_bp.route('/categories', methods=['GET'])
def get_categories():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        search = request.args.get('search', '')
        
        query = Category.query
        if search:
            query = query.filter(Category.name.contains(search))
        
        categories = query.paginate(page=page, per_page=per_page, error_out=False)
        
        return jsonify({
            'categories': [cat.to_dict() for cat in categories.items],
            'total': categories.total,
            'pages': categories.pages,
            'current_page': page
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@inventory_bp.route('/categories', methods=['POST'])
def create_category():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        data = request.get_json()
        name = data.get('name')
        description = data.get('description')
        
        if not name:
            return jsonify({'error': 'Category name is required'}), 400
        
        if Category.query.filter_by(name=name).first():
            return jsonify({'error': 'Category already exists'}), 400
        
        category = Category(name=name, description=description)
        db.session.add(category)
        db.session.commit()
        
        return jsonify({
            'message': 'Category created successfully',
            'category': category.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@inventory_bp.route('/categories/<int:category_id>', methods=['PUT'])
def update_category(category_id):
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        category = Category.query.get(category_id)
        if not category:
            return jsonify({'error': 'Category not found'}), 404
        
        data = request.get_json()
        name = data.get('name')
        description = data.get('description')
        
        if name and name != category.name:
            if Category.query.filter_by(name=name).first():
                return jsonify({'error': 'Category name already exists'}), 400
            category.name = name
        
        if description is not None:
            category.description = description
        
        db.session.commit()
        
        return jsonify({
            'message': 'Category updated successfully',
            'category': category.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@inventory_bp.route('/categories/<int:category_id>', methods=['DELETE'])
def delete_category(category_id):
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        category = Category.query.get(category_id)
        if not category:
            return jsonify({'error': 'Category not found'}), 404
        
        # Check if category has products
        if category.products:
            return jsonify({'error': 'Cannot delete category with existing products'}), 400
        
        db.session.delete(category)
        db.session.commit()
        
        return jsonify({'message': 'Category deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Manufacturers routes
@inventory_bp.route('/manufacturers', methods=['GET'])
def get_manufacturers():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        search = request.args.get('search', '')
        
        query = Manufacturer.query
        if search:
            query = query.filter(Manufacturer.name.contains(search))
        
        manufacturers = query.paginate(page=page, per_page=per_page, error_out=False)
        
        return jsonify({
            'manufacturers': [mfr.to_dict() for mfr in manufacturers.items],
            'total': manufacturers.total,
            'pages': manufacturers.pages,
            'current_page': page
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@inventory_bp.route('/manufacturers', methods=['POST'])
def create_manufacturer():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        data = request.get_json()
        name = data.get('name')
        contact_person = data.get('contact_person')
        phone = data.get('phone')
        email = data.get('email')
        address = data.get('address')
        
        if not name:
            return jsonify({'error': 'Manufacturer name is required'}), 400
        
        if Manufacturer.query.filter_by(name=name).first():
            return jsonify({'error': 'Manufacturer already exists'}), 400
        
        manufacturer = Manufacturer(
            name=name,
            contact_person=contact_person,
            phone=phone,
            email=email,
            address=address
        )
        db.session.add(manufacturer)
        db.session.commit()
        
        return jsonify({
            'message': 'Manufacturer created successfully',
            'manufacturer': manufacturer.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@inventory_bp.route('/manufacturers/<int:manufacturer_id>', methods=['PUT'])
def update_manufacturer(manufacturer_id):
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        manufacturer = Manufacturer.query.get(manufacturer_id)
        if not manufacturer:
            return jsonify({'error': 'Manufacturer not found'}), 404
        
        data = request.get_json()
        
        if data.get('name') and data.get('name') != manufacturer.name:
            if Manufacturer.query.filter_by(name=data.get('name')).first():
                return jsonify({'error': 'Manufacturer name already exists'}), 400
            manufacturer.name = data.get('name')
        
        manufacturer.contact_person = data.get('contact_person', manufacturer.contact_person)
        manufacturer.phone = data.get('phone', manufacturer.phone)
        manufacturer.email = data.get('email', manufacturer.email)
        manufacturer.address = data.get('address', manufacturer.address)
        
        db.session.commit()
        
        return jsonify({
            'message': 'Manufacturer updated successfully',
            'manufacturer': manufacturer.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@inventory_bp.route('/manufacturers/<int:manufacturer_id>', methods=['DELETE'])
def delete_manufacturer(manufacturer_id):
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        manufacturer = Manufacturer.query.get(manufacturer_id)
        if not manufacturer:
            return jsonify({'error': 'Manufacturer not found'}), 404
        
        # Check if manufacturer has products
        if manufacturer.products:
            return jsonify({'error': 'Cannot delete manufacturer with existing products'}), 400
        
        db.session.delete(manufacturer)
        db.session.commit()
        
        return jsonify({'message': 'Manufacturer deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Formulas routes
@inventory_bp.route('/formulas', methods=['GET'])
def get_formulas():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        search = request.args.get('search', '')
        
        query = Formula.query
        if search:
            query = query.filter(Formula.name.contains(search))
        
        formulas = query.paginate(page=page, per_page=per_page, error_out=False)
        
        return jsonify({
            'formulas': [formula.to_dict() for formula in formulas.items],
            'total': formulas.total,
            'pages': formulas.pages,
            'current_page': page
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@inventory_bp.route('/formulas', methods=['POST'])
def create_formula():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        data = request.get_json()
        name = data.get('name')
        composition = data.get('composition')
        description = data.get('description')
        
        if not name:
            return jsonify({'error': 'Formula name is required'}), 400
        
        if Formula.query.filter_by(name=name).first():
            return jsonify({'error': 'Formula already exists'}), 400
        
        formula = Formula(
            name=name,
            composition=composition,
            description=description
        )
        db.session.add(formula)
        db.session.commit()
        
        return jsonify({
            'message': 'Formula created successfully',
            'formula': formula.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@inventory_bp.route('/formulas/<int:formula_id>', methods=['PUT'])
def update_formula(formula_id):
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        formula = Formula.query.get(formula_id)
        if not formula:
            return jsonify({'error': 'Formula not found'}), 404
        
        data = request.get_json()
        
        if data.get('name') and data.get('name') != formula.name:
            if Formula.query.filter_by(name=data.get('name')).first():
                return jsonify({'error': 'Formula name already exists'}), 400
            formula.name = data.get('name')
        
        formula.composition = data.get('composition', formula.composition)
        formula.description = data.get('description', formula.description)
        
        db.session.commit()
        
        return jsonify({
            'message': 'Formula updated successfully',
            'formula': formula.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@inventory_bp.route('/formulas/<int:formula_id>', methods=['DELETE'])
def delete_formula(formula_id):
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        formula = Formula.query.get(formula_id)
        if not formula:
            return jsonify({'error': 'Formula not found'}), 404
        
        # Check if formula has products
        if formula.products:
            return jsonify({'error': 'Cannot delete formula with existing products'}), 400
        
        db.session.delete(formula)
        db.session.commit()
        
        return jsonify({'message': 'Formula deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Suppliers routes
@inventory_bp.route('/suppliers', methods=['GET'])
def get_suppliers():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        search = request.args.get('search', '')
        
        query = Supplier.query
        if search:
            query = query.filter(Supplier.name.contains(search))
        
        suppliers = query.paginate(page=page, per_page=per_page, error_out=False)
        
        return jsonify({
            'suppliers': [supplier.to_dict() for supplier in suppliers.items],
            'total': suppliers.total,
            'pages': suppliers.pages,
            'current_page': page
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@inventory_bp.route('/suppliers', methods=['POST'])
def create_supplier():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        data = request.get_json()
        name = data.get('name')
        contact_person = data.get('contact_person')
        phone = data.get('phone')
        email = data.get('email')
        address = data.get('address')
        
        if not name:
            return jsonify({'error': 'Supplier name is required'}), 400
        
        if Supplier.query.filter_by(name=name).first():
            return jsonify({'error': 'Supplier already exists'}), 400
        
        supplier = Supplier(
            name=name,
            contact_person=contact_person,
            phone=phone,
            email=email,
            address=address
        )
        db.session.add(supplier)
        db.session.commit()
        
        return jsonify({
            'message': 'Supplier created successfully',
            'supplier': supplier.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@inventory_bp.route('/suppliers/<int:supplier_id>', methods=['PUT'])
def update_supplier(supplier_id):
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        supplier = Supplier.query.get(supplier_id)
        if not supplier:
            return jsonify({'error': 'Supplier not found'}), 404
        
        data = request.get_json()
        
        if data.get('name') and data.get('name') != supplier.name:
            if Supplier.query.filter_by(name=data.get('name')).first():
                return jsonify({'error': 'Supplier name already exists'}), 400
            supplier.name = data.get('name')
        
        supplier.contact_person = data.get('contact_person', supplier.contact_person)
        supplier.phone = data.get('phone', supplier.phone)
        supplier.email = data.get('email', supplier.email)
        supplier.address = data.get('address', supplier.address)
        
        db.session.commit()
        
        return jsonify({
            'message': 'Supplier updated successfully',
            'supplier': supplier.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@inventory_bp.route('/suppliers/<int:supplier_id>', methods=['DELETE'])
def delete_supplier(supplier_id):
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        supplier = Supplier.query.get(supplier_id)
        if not supplier:
            return jsonify({'error': 'Supplier not found'}), 404
        
        # Check if supplier has batches
        if supplier.batches:
            return jsonify({'error': 'Cannot delete supplier with existing batches'}), 400
        
        db.session.delete(supplier)
        db.session.commit()
        
        return jsonify({'message': 'Supplier deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Products routes
@inventory_bp.route('/products', methods=['GET'])
def get_products():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        search = request.args.get('search', '')
        is_medical = request.args.get('is_medical')
        
        query = Product.query
        if search:
            query = query.filter(Product.name.contains(search))
        if is_medical is not None:
            query = query.filter(Product.is_medical == (is_medical.lower() == 'true'))
        
        products = query.paginate(page=page, per_page=per_page, error_out=False)
        
        return jsonify({
            'products': [product.to_dict() for product in products.items],
            'total': products.total,
            'pages': products.pages,
            'current_page': page
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@inventory_bp.route('/products', methods=['POST'])
def create_product():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        data = request.get_json()
        name = data.get('name')
        brand_name = data.get('brand_name')
        generic_name = data.get('generic_name')
        category_id = data.get('category_id')
        manufacturer_id = data.get('manufacturer_id')
        formula_id = data.get('formula_id')
        dose = data.get('dose')
        is_medical = data.get('is_medical', True)
        unit = data.get('unit', 'pieces')
        
        if not all([name, category_id, manufacturer_id]):
            return jsonify({'error': 'Name, category, and manufacturer are required'}), 400
        
        product = Product(
            name=name,
            brand_name=brand_name,
            generic_name=generic_name,
            category_id=category_id,
            manufacturer_id=manufacturer_id,
            formula_id=formula_id,
            dose=dose,
            is_medical=is_medical,
            unit=unit
        )
        db.session.add(product)
        db.session.commit()
        
        return jsonify({
            'message': 'Product created successfully',
            'product': product.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Batches routes
@inventory_bp.route('/batches', methods=['GET'])
def get_batches():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        search = request.args.get('search', '')
        
        query = Batch.query
        if search:
            query = query.filter(Batch.batch_no.contains(search))
        
        batches = query.paginate(page=page, per_page=per_page, error_out=False)
        
        return jsonify({
            'batches': [batch.to_dict() for batch in batches.items],
            'total': batches.total,
            'pages': batches.pages,
            'current_page': page
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@inventory_bp.route('/batches', methods=['POST'])
def create_batch():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        data = request.get_json()
        batch_no = data.get('batch_no')
        product_id = data.get('product_id')
        supplier_id = data.get('supplier_id')
        quantity = data.get('quantity')
        cost_price = data.get('cost_price')
        sell_price = data.get('sell_price')
        supplier_invoice_no = data.get('supplier_invoice_no')
        production_date = data.get('production_date')
        expire_date = data.get('expire_date')
        
        if not all([batch_no, product_id, supplier_id, quantity, cost_price, sell_price]):
            return jsonify({'error': 'All required fields must be provided'}), 400
        
        batch = Batch(
            batch_no=batch_no,
            product_id=product_id,
            supplier_id=supplier_id,
            quantity=quantity,
            remaining_quantity=quantity,
            cost_price=cost_price,
            sell_price=sell_price,
            supplier_invoice_no=supplier_invoice_no,
            production_date=datetime.strptime(production_date, '%Y-%m-%d').date() if production_date else None,
            expire_date=datetime.strptime(expire_date, '%Y-%m-%d').date() if expire_date else None
        )
        db.session.add(batch)
        
        # Update product quantities
        product = Product.query.get(product_id)
        if product:
            product.total_quantity += quantity
            product.remaining_quantity += quantity
        
        db.session.commit()
        
        return jsonify({
            'message': 'Batch created successfully',
            'batch': batch.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

