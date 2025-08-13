from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False, default='staff')  # admin, staff
    full_name = db.Column(db.String(100), nullable=False)
    phone = db.Column(db.String(20))
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'role': self.role,
            'full_name': self.full_name,
            'phone': self.phone,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Staff(db.Model):
    __tablename__ = 'staff'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    employee_id = db.Column(db.String(20), unique=True, nullable=False)
    position = db.Column(db.String(50))
    salary = db.Column(db.Float)
    hire_date = db.Column(db.Date)
    
    user = db.relationship('User', backref='staff_profile')
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'employee_id': self.employee_id,
            'position': self.position,
            'salary': self.salary,
            'hire_date': self.hire_date.isoformat() if self.hire_date else None,
            'user': self.user.to_dict() if self.user else None
        }

class Shift(db.Model):
    __tablename__ = 'shifts'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), nullable=False)
    start_time = db.Column(db.Time, nullable=False)
    end_time = db.Column(db.Time, nullable=False)
    description = db.Column(db.Text)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'start_time': self.start_time.strftime('%H:%M') if self.start_time else None,
            'end_time': self.end_time.strftime('%H:%M') if self.end_time else None,
            'description': self.description
        }

class StaffShift(db.Model):
    __tablename__ = 'staff_shifts'
    
    id = db.Column(db.Integer, primary_key=True)
    staff_id = db.Column(db.Integer, db.ForeignKey('staff.id'), nullable=False)
    shift_id = db.Column(db.Integer, db.ForeignKey('shifts.id'), nullable=False)
    assigned_date = db.Column(db.Date, nullable=False)
    
    staff = db.relationship('Staff', backref='assigned_shifts')
    shift = db.relationship('Shift', backref='assigned_staff')
    
    def to_dict(self):
        return {
            'id': self.id,
            'staff_id': self.staff_id,
            'shift_id': self.shift_id,
            'assigned_date': self.assigned_date.isoformat() if self.assigned_date else None,
            'staff': self.staff.to_dict() if self.staff else None,
            'shift': self.shift.to_dict() if self.shift else None
        }

class Attendance(db.Model):
    __tablename__ = 'attendance'
    
    id = db.Column(db.Integer, primary_key=True)
    staff_id = db.Column(db.Integer, db.ForeignKey('staff.id'), nullable=False)
    date = db.Column(db.Date, nullable=False)
    check_in = db.Column(db.DateTime)
    check_out = db.Column(db.DateTime)
    status = db.Column(db.String(20), default='present')  # present, absent, late
    
    staff = db.relationship('Staff', backref='attendance_records')
    
    def to_dict(self):
        return {
            'id': self.id,
            'staff_id': self.staff_id,
            'date': self.date.isoformat() if self.date else None,
            'check_in': self.check_in.isoformat() if self.check_in else None,
            'check_out': self.check_out.isoformat() if self.check_out else None,
            'status': self.status
        }

class Category(db.Model):
    __tablename__ = 'categories'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, unique=True)
    description = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Manufacturer(db.Model):
    __tablename__ = 'manufacturers'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, unique=True)
    contact_person = db.Column(db.String(100))
    phone = db.Column(db.String(20))
    email = db.Column(db.String(120))
    address = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'contact_person': self.contact_person,
            'phone': self.phone,
            'email': self.email,
            'address': self.address,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Formula(db.Model):
    __tablename__ = 'formulas'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, unique=True)
    composition = db.Column(db.Text)
    description = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'composition': self.composition,
            'description': self.description,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Supplier(db.Model):
    __tablename__ = 'suppliers'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, unique=True)
    contact_person = db.Column(db.String(100))
    phone = db.Column(db.String(20))
    email = db.Column(db.String(120))
    address = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'contact_person': self.contact_person,
            'phone': self.phone,
            'email': self.email,
            'address': self.address,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Product(db.Model):
    __tablename__ = 'products'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    brand_name = db.Column(db.String(100))
    generic_name = db.Column(db.String(200))
    category_id = db.Column(db.Integer, db.ForeignKey('categories.id'), nullable=False)
    manufacturer_id = db.Column(db.Integer, db.ForeignKey('manufacturers.id'), nullable=False)
    formula_id = db.Column(db.Integer, db.ForeignKey('formulas.id'))
    dose = db.Column(db.String(50))
    is_medical = db.Column(db.Boolean, default=True)
    total_quantity = db.Column(db.Integer, default=0)
    remaining_quantity = db.Column(db.Integer, default=0)
    unit = db.Column(db.String(20), default='pieces')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    category = db.relationship('Category', backref='products')
    manufacturer = db.relationship('Manufacturer', backref='products')
    formula = db.relationship('Formula', backref='products')
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'brand_name': self.brand_name,
            'generic_name': self.generic_name,
            'category_id': self.category_id,
            'manufacturer_id': self.manufacturer_id,
            'formula_id': self.formula_id,
            'dose': self.dose,
            'is_medical': self.is_medical,
            'total_quantity': self.total_quantity,
            'remaining_quantity': self.remaining_quantity,
            'unit': self.unit,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'category': self.category.to_dict() if self.category else None,
            'manufacturer': self.manufacturer.to_dict() if self.manufacturer else None,
            'formula': self.formula.to_dict() if self.formula else None
        }

class Batch(db.Model):
    __tablename__ = 'batches'
    
    id = db.Column(db.Integer, primary_key=True)
    batch_no = db.Column(db.String(50), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    supplier_id = db.Column(db.Integer, db.ForeignKey('suppliers.id'), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    remaining_quantity = db.Column(db.Integer, nullable=False)
    supplier_invoice_no = db.Column(db.String(50))
    cost_price = db.Column(db.Float, nullable=False)
    sell_price = db.Column(db.Float, nullable=False)
    production_date = db.Column(db.Date)
    expire_date = db.Column(db.Date)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    product = db.relationship('Product', backref='batches')
    supplier = db.relationship('Supplier', backref='batches')
    
    def to_dict(self):
        return {
            'id': self.id,
            'batch_no': self.batch_no,
            'product_id': self.product_id,
            'supplier_id': self.supplier_id,
            'quantity': self.quantity,
            'remaining_quantity': self.remaining_quantity,
            'supplier_invoice_no': self.supplier_invoice_no,
            'cost_price': self.cost_price,
            'sell_price': self.sell_price,
            'production_date': self.production_date.isoformat() if self.production_date else None,
            'expire_date': self.expire_date.isoformat() if self.expire_date else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'product': self.product.to_dict() if self.product else None,
            'supplier': self.supplier.to_dict() if self.supplier else None
        }

class Sale(db.Model):
    __tablename__ = 'sales'
    
    id = db.Column(db.Integer, primary_key=True)
    invoice_no = db.Column(db.String(50), unique=True, nullable=False)
    customer_name = db.Column(db.String(100))
    customer_phone = db.Column(db.String(20))
    staff_id = db.Column(db.Integer, db.ForeignKey('staff.id'), nullable=False)
    total_amount = db.Column(db.Float, nullable=False)
    discount = db.Column(db.Float, default=0)
    tax = db.Column(db.Float, default=0)
    final_amount = db.Column(db.Float, nullable=False)
    payment_method = db.Column(db.String(20), default='cash')
    sale_date = db.Column(db.DateTime, default=datetime.utcnow)
    
    staff = db.relationship('Staff', backref='sales')
    
    def to_dict(self):
        return {
            'id': self.id,
            'invoice_no': self.invoice_no,
            'customer_name': self.customer_name,
            'customer_phone': self.customer_phone,
            'staff_id': self.staff_id,
            'total_amount': self.total_amount,
            'discount': self.discount,
            'tax': self.tax,
            'final_amount': self.final_amount,
            'payment_method': self.payment_method,
            'sale_date': self.sale_date.isoformat() if self.sale_date else None,
            'staff': self.staff.to_dict() if self.staff else None
        }

class SaleItem(db.Model):
    __tablename__ = 'sale_items'
    
    id = db.Column(db.Integer, primary_key=True)
    sale_id = db.Column(db.Integer, db.ForeignKey('sales.id'), nullable=False)
    batch_id = db.Column(db.Integer, db.ForeignKey('batches.id'), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    unit_price = db.Column(db.Float, nullable=False)
    total_price = db.Column(db.Float, nullable=False)
    
    sale = db.relationship('Sale', backref='items')
    batch = db.relationship('Batch', backref='sale_items')
    
    def to_dict(self):
        return {
            'id': self.id,
            'sale_id': self.sale_id,
            'batch_id': self.batch_id,
            'quantity': self.quantity,
            'unit_price': self.unit_price,
            'total_price': self.total_price,
            'batch': self.batch.to_dict() if self.batch else None
        }

class Return(db.Model):
    __tablename__ = 'returns'
    
    id = db.Column(db.Integer, primary_key=True)
    return_no = db.Column(db.String(50), unique=True, nullable=False)
    sale_id = db.Column(db.Integer, db.ForeignKey('sales.id'), nullable=False)
    staff_id = db.Column(db.Integer, db.ForeignKey('staff.id'), nullable=False)
    reason = db.Column(db.Text)
    total_amount = db.Column(db.Float, nullable=False)
    return_date = db.Column(db.DateTime, default=datetime.utcnow)
    
    sale = db.relationship('Sale', backref='returns')
    staff = db.relationship('Staff', backref='returns')
    
    def to_dict(self):
        return {
            'id': self.id,
            'return_no': self.return_no,
            'sale_id': self.sale_id,
            'staff_id': self.staff_id,
            'reason': self.reason,
            'total_amount': self.total_amount,
            'return_date': self.return_date.isoformat() if self.return_date else None,
            'sale': self.sale.to_dict() if self.sale else None,
            'staff': self.staff.to_dict() if self.staff else None
        }

class ReturnItem(db.Model):
    __tablename__ = 'return_items'
    
    id = db.Column(db.Integer, primary_key=True)
    return_id = db.Column(db.Integer, db.ForeignKey('returns.id'), nullable=False)
    sale_item_id = db.Column(db.Integer, db.ForeignKey('sale_items.id'), nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    unit_price = db.Column(db.Float, nullable=False)
    total_price = db.Column(db.Float, nullable=False)
    
    return_record = db.relationship('Return', backref='items')
    sale_item = db.relationship('SaleItem', backref='return_items')
    
    def to_dict(self):
        return {
            'id': self.id,
            'return_id': self.return_id,
            'sale_item_id': self.sale_item_id,
            'quantity': self.quantity,
            'unit_price': self.unit_price,
            'total_price': self.total_price,
            'sale_item': self.sale_item.to_dict() if self.sale_item else None
        }

