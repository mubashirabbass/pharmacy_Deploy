#!/usr/bin/env python3
"""
Database initialization script for Pharmacy Management System.
This script creates all necessary tables and seeds initial data.
"""

import os
import sys
import datetime

# Add the src directory to the path so we can import our app
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from src.models.pharmacy import db, User, Role, Category, Manufacturer, Formula, Supplier, Product, Staff, Shift

def init_db():
    """Initialize the database with tables and seed data."""
    print("Creating database tables...")
    db.create_all()
    
    # Check if we already have data
    if User.query.first() is not None:
        print("Database already contains data. Skipping initialization.")
        return
    
    print("Seeding initial data...")
    
    # Create roles
    admin_role = Role(name="admin", description="Administrator with full access")
    pharmacist_role = Role(name="pharmacist", description="Pharmacist with inventory and sales access")
    cashier_role = Role(name="cashier", description="Cashier with sales access only")
    inventory_role = Role(name="inventory_manager", description="Inventory manager with stock access")
    staff_role = Role(name="staff", description="General staff with limited access")
    
    db.session.add_all([admin_role, pharmacist_role, cashier_role, inventory_role, staff_role])
    db.session.commit()
    
    # Create admin user
    admin_user = User(
        username="admin",
        email="admin@pharmacy.pk",
        full_name="System Administrator",
        role="admin"
    )
    admin_user.set_password("admin123")  # This should be changed immediately after deployment
    db.session.add(admin_user)
    
    # Create sample categories
    categories = [
        Category(name="Pain Relief", description="Medicines for pain relief"),
        Category(name="Antibiotics", description="Medicines to treat bacterial infections"),
        Category(name="Antihistamines", description="Medicines for allergies"),
        Category(name="Vitamins", description="Nutritional supplements"),
        Category(name="First Aid", description="First aid supplies")
    ]
    db.session.add_all(categories)
    
    # Create sample manufacturers
    manufacturers = [
        Manufacturer(name="Panadol", contact_person="John Smith", phone="+92 300 1111111", email="contact@panadol.com"),
        Manufacturer(name="Amoxil", contact_person="Jane Doe", phone="+92 300 2222222", email="contact@amoxil.com"),
        Manufacturer(name="Advil", contact_person="Robert Johnson", phone="+92 300 3333333", email="contact@advil.com"),
        Manufacturer(name="Zyrtec", contact_person="Sarah Williams", phone="+92 300 4444444", email="contact@zyrtec.com"),
        Manufacturer(name="Prilosec", contact_person="Michael Brown", phone="+92 300 5555555", email="contact@prilosec.com")
    ]
    db.session.add_all(manufacturers)
    
    # Create sample formulas
    formulas = [
        Formula(name="Paracetamol", description="Pain reliever and fever reducer"),
        Formula(name="Amoxicillin", description="Antibiotic medication"),
        Formula(name="Ibuprofen", description="Nonsteroidal anti-inflammatory drug"),
        Formula(name="Cetirizine", description="Antihistamine for allergies"),
        Formula(name="Omeprazole", description="Proton pump inhibitor")
    ]
    db.session.add_all(formulas)
    
    # Create sample suppliers
    suppliers = [
        Supplier(name="MediSupply", contact_person="Ali Ahmed", phone="+92 300 6666666", email="contact@medisupply.pk"),
        Supplier(name="PharmaWholesale", contact_person="Fatima Khan", phone="+92 300 7777777", email="contact@pharmawholesale.pk"),
        Supplier(name="MediImport", contact_person="Hassan Ali", phone="+92 300 8888888", email="contact@mediimport.pk")
    ]
    db.session.add_all(suppliers)
    
    db.session.commit()
    
    # Create sample products
    products = [
        Product(
            name="Paracetamol",
            brand_name="Panadol",
            generic_name="Paracetamol",
            category_id=1,
            formula_id=1,
            manufacturer_id=1,
            description="Pain reliever and fever reducer",
            dosage="500mg",
            total_quantity=100,
            remaining_quantity=100,
            cost_price=10.00,
            sell_price=15.50
        ),
        Product(
            name="Amoxicillin",
            brand_name="Amoxil",
            generic_name="Amoxicillin",
            category_id=2,
            formula_id=2,
            manufacturer_id=2,
            description="Antibiotic medication",
            dosage="250mg",
            total_quantity=50,
            remaining_quantity=50,
            cost_price=35.00,
            sell_price=45.75
        ),
        Product(
            name="Ibuprofen",
            brand_name="Advil",
            generic_name="Ibuprofen",
            category_id=1,
            formula_id=3,
            manufacturer_id=3,
            description="Nonsteroidal anti-inflammatory drug",
            dosage="200mg",
            total_quantity=75,
            remaining_quantity=75,
            cost_price=20.00,
            sell_price=25.00
        ),
        Product(
            name="Cetirizine",
            brand_name="Zyrtec",
            generic_name="Cetirizine",
            category_id=3,
            formula_id=4,
            manufacturer_id=4,
            description="Antihistamine for allergies",
            dosage="10mg",
            total_quantity=60,
            remaining_quantity=60,
            cost_price=30.00,
            sell_price=35.25
        ),
        Product(
            name="Omeprazole",
            brand_name="Prilosec",
            generic_name="Omeprazole",
            category_id=1,
            formula_id=5,
            manufacturer_id=5,
            description="Proton pump inhibitor",
            dosage="20mg",
            total_quantity=40,
            remaining_quantity=40,
            cost_price=45.00,
            sell_price=55.50
        )
    ]
    db.session.add_all(products)
    
    # Create sample staff
    staff = [
        Staff(
            full_name="Muhammad Ali",
            username="mali",
            email="mali@pharmacy.pk",
            phone="+92 300 1234567",
            role="pharmacist",
            active=True
        ),
        Staff(
            full_name="Fatima Zahra",
            username="fzahra",
            email="fzahra@pharmacy.pk",
            phone="+92 300 7654321",
            role="cashier",
            active=True
        )
    ]
    
    for s in staff:
        s.set_password("password123")  # This should be changed immediately after deployment
    
    db.session.add_all(staff)
    db.session.commit()
    
    print("Database initialization complete!")

if __name__ == "__main__":
    init_db()

