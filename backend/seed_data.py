#!/usr/bin/env python3
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))

from src.models.pharmacy import db, User, Staff, Category, Manufacturer, Formula, Supplier
from src.main import app
from datetime import datetime, date

def seed_data():
    with app.app_context():
        # Create tables
        db.create_all()
        
        # Check if admin user already exists
        admin_user = User.query.filter_by(username='admin').first()
        if not admin_user:
            # Create admin user
            admin_user = User(
                username='admin',
                email='admin@pharmacy.com',
                full_name='System Administrator',
                role='admin',
                phone='+92-300-1234567'
            )
            admin_user.set_password('admin123')
            db.session.add(admin_user)
            print("Created admin user: username=admin, password=admin123")
        
        # Create sample staff user
        staff_user = User.query.filter_by(username='staff1').first()
        if not staff_user:
            staff_user = User(
                username='staff1',
                email='staff1@pharmacy.com',
                full_name='Ahmed Ali',
                role='staff',
                phone='+92-300-7654321'
            )
            staff_user.set_password('staff123')
            db.session.add(staff_user)
            db.session.flush()
            
            # Create staff profile
            staff_profile = Staff(
                user_id=staff_user.id,
                employee_id='EMP001',
                position='Pharmacist',
                salary=50000.0,
                hire_date=date.today()
            )
            db.session.add(staff_profile)
            print("Created staff user: username=staff1, password=staff123")
        
        # Create sample categories
        categories = [
            {'name': 'Antibiotics', 'description': 'Medications that fight bacterial infections'},
            {'name': 'Pain Relief', 'description': 'Pain management medications'},
            {'name': 'Vitamins', 'description': 'Vitamin supplements and nutritional products'},
            {'name': 'First Aid', 'description': 'First aid and wound care products'},
            {'name': 'Personal Care', 'description': 'Personal hygiene and care products'}
        ]
        
        for cat_data in categories:
            if not Category.query.filter_by(name=cat_data['name']).first():
                category = Category(**cat_data)
                db.session.add(category)
                print(f"Created category: {cat_data['name']}")
        
        # Create sample manufacturers
        manufacturers = [
            {
                'name': 'GlaxoSmithKline Pakistan',
                'contact_person': 'Muhammad Hassan',
                'phone': '+92-21-1234567',
                'email': 'contact@gsk.pk',
                'address': 'Karachi, Pakistan'
            },
            {
                'name': 'Pfizer Pakistan',
                'contact_person': 'Fatima Khan',
                'phone': '+92-21-2345678',
                'email': 'info@pfizer.pk',
                'address': 'Lahore, Pakistan'
            },
            {
                'name': 'Novartis Pakistan',
                'contact_person': 'Ali Ahmed',
                'phone': '+92-21-3456789',
                'email': 'contact@novartis.pk',
                'address': 'Islamabad, Pakistan'
            }
        ]
        
        for mfr_data in manufacturers:
            if not Manufacturer.query.filter_by(name=mfr_data['name']).first():
                manufacturer = Manufacturer(**mfr_data)
                db.session.add(manufacturer)
                print(f"Created manufacturer: {mfr_data['name']}")
        
        # Create sample formulas
        formulas = [
            {
                'name': 'Paracetamol 500mg',
                'composition': 'Paracetamol 500mg',
                'description': 'Pain relief and fever reducer'
            },
            {
                'name': 'Amoxicillin 250mg',
                'composition': 'Amoxicillin 250mg',
                'description': 'Antibiotic for bacterial infections'
            },
            {
                'name': 'Multivitamin Complex',
                'composition': 'Vitamin A, B, C, D, E complex',
                'description': 'Daily vitamin supplement'
            }
        ]
        
        for formula_data in formulas:
            if not Formula.query.filter_by(name=formula_data['name']).first():
                formula = Formula(**formula_data)
                db.session.add(formula)
                print(f"Created formula: {formula_data['name']}")
        
        # Create sample suppliers
        suppliers = [
            {
                'name': 'Medico Distributors',
                'contact_person': 'Usman Malik',
                'phone': '+92-42-1234567',
                'email': 'sales@medico.pk',
                'address': 'Lahore, Pakistan'
            },
            {
                'name': 'Health Plus Suppliers',
                'contact_person': 'Ayesha Siddique',
                'phone': '+92-21-7654321',
                'email': 'info@healthplus.pk',
                'address': 'Karachi, Pakistan'
            }
        ]
        
        for supplier_data in suppliers:
            if not Supplier.query.filter_by(name=supplier_data['name']).first():
                supplier = Supplier(**supplier_data)
                db.session.add(supplier)
                print(f"Created supplier: {supplier_data['name']}")
        
        # Commit all changes
        db.session.commit()
        print("Database seeded successfully!")

if __name__ == '__main__':
    seed_data()

