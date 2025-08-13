from flask import Blueprint, request, jsonify, session
from src.models.pharmacy import db, User, Staff, Shift, StaffShift, Attendance
from datetime import datetime, date, time

staff_bp = Blueprint('staff', __name__)

def require_auth():
    if 'user_id' not in session:
        return False
    return True

def require_admin():
    if 'user_id' not in session:
        return False
    user = User.query.get(session['user_id'])
    return user and user.role == 'admin'

# Staff routes
@staff_bp.route('/staff', methods=['GET'])
def get_staff():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        search = request.args.get('search', '')
        
        query = Staff.query.join(User)
        if search:
            query = query.filter(User.full_name.contains(search))
        
        staff_members = query.paginate(page=page, per_page=per_page, error_out=False)
        
        return jsonify({
            'staff': [staff.to_dict() for staff in staff_members.items],
            'total': staff_members.total,
            'pages': staff_members.pages,
            'current_page': page
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/staff/<int:staff_id>', methods=['GET'])
def get_staff_member(staff_id):
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        staff = Staff.query.get(staff_id)
        if not staff:
            return jsonify({'error': 'Staff member not found'}), 404
        
        return jsonify(staff.to_dict()), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/staff/<int:staff_id>', methods=['PUT'])
def update_staff(staff_id):
    try:
        if not require_admin():
            return jsonify({'error': 'Admin access required'}), 403
        
        staff = Staff.query.get(staff_id)
        if not staff:
            return jsonify({'error': 'Staff member not found'}), 404
        
        data = request.get_json()
        
        # Update staff profile
        if data.get('employee_id') and data.get('employee_id') != staff.employee_id:
            if Staff.query.filter_by(employee_id=data.get('employee_id')).first():
                return jsonify({'error': 'Employee ID already exists'}), 400
            staff.employee_id = data.get('employee_id')
        
        staff.position = data.get('position', staff.position)
        staff.salary = data.get('salary', staff.salary)
        if data.get('hire_date'):
            staff.hire_date = datetime.strptime(data.get('hire_date'), '%Y-%m-%d').date()
        
        # Update user profile
        user = staff.user
        user.full_name = data.get('full_name', user.full_name)
        user.email = data.get('email', user.email)
        user.phone = data.get('phone', user.phone)
        user.is_active = data.get('is_active', user.is_active)
        
        db.session.commit()
        
        return jsonify({
            'message': 'Staff member updated successfully',
            'staff': staff.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Shifts routes
@staff_bp.route('/shifts', methods=['GET'])
def get_shifts():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        shifts = Shift.query.all()
        
        return jsonify({
            'shifts': [shift.to_dict() for shift in shifts]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/shifts', methods=['POST'])
def create_shift():
    try:
        if not require_admin():
            return jsonify({'error': 'Admin access required'}), 403
        
        data = request.get_json()
        name = data.get('name')
        start_time = data.get('start_time')
        end_time = data.get('end_time')
        description = data.get('description')
        
        if not all([name, start_time, end_time]):
            return jsonify({'error': 'Name, start time, and end time are required'}), 400
        
        shift = Shift(
            name=name,
            start_time=datetime.strptime(start_time, '%H:%M').time(),
            end_time=datetime.strptime(end_time, '%H:%M').time(),
            description=description
        )
        db.session.add(shift)
        db.session.commit()
        
        return jsonify({
            'message': 'Shift created successfully',
            'shift': shift.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/shifts/<int:shift_id>', methods=['PUT'])
def update_shift(shift_id):
    try:
        if not require_admin():
            return jsonify({'error': 'Admin access required'}), 403
        
        shift = Shift.query.get(shift_id)
        if not shift:
            return jsonify({'error': 'Shift not found'}), 404
        
        data = request.get_json()
        
        shift.name = data.get('name', shift.name)
        shift.description = data.get('description', shift.description)
        
        if data.get('start_time'):
            shift.start_time = datetime.strptime(data.get('start_time'), '%H:%M').time()
        if data.get('end_time'):
            shift.end_time = datetime.strptime(data.get('end_time'), '%H:%M').time()
        
        db.session.commit()
        
        return jsonify({
            'message': 'Shift updated successfully',
            'shift': shift.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/shifts/<int:shift_id>', methods=['DELETE'])
def delete_shift(shift_id):
    try:
        if not require_admin():
            return jsonify({'error': 'Admin access required'}), 403
        
        shift = Shift.query.get(shift_id)
        if not shift:
            return jsonify({'error': 'Shift not found'}), 404
        
        # Check if shift has assignments
        if shift.assigned_staff:
            return jsonify({'error': 'Cannot delete shift with existing assignments'}), 400
        
        db.session.delete(shift)
        db.session.commit()
        
        return jsonify({'message': 'Shift deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Staff shift assignments
@staff_bp.route('/staff-shifts', methods=['GET'])
def get_staff_shifts():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        date_param = request.args.get('date')
        staff_id = request.args.get('staff_id')
        
        query = StaffShift.query
        
        if date_param:
            query_date = datetime.strptime(date_param, '%Y-%m-%d').date()
            query = query.filter(StaffShift.assigned_date == query_date)
        
        if staff_id:
            query = query.filter(StaffShift.staff_id == staff_id)
        
        staff_shifts = query.all()
        
        return jsonify({
            'staff_shifts': [ss.to_dict() for ss in staff_shifts]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/staff-shifts', methods=['POST'])
def assign_shift():
    try:
        if not require_admin():
            return jsonify({'error': 'Admin access required'}), 403
        
        data = request.get_json()
        staff_id = data.get('staff_id')
        shift_id = data.get('shift_id')
        assigned_date = data.get('assigned_date')
        
        if not all([staff_id, shift_id, assigned_date]):
            return jsonify({'error': 'Staff ID, shift ID, and date are required'}), 400
        
        # Check if assignment already exists
        existing = StaffShift.query.filter_by(
            staff_id=staff_id,
            assigned_date=datetime.strptime(assigned_date, '%Y-%m-%d').date()
        ).first()
        
        if existing:
            return jsonify({'error': 'Staff member already has a shift assigned for this date'}), 400
        
        staff_shift = StaffShift(
            staff_id=staff_id,
            shift_id=shift_id,
            assigned_date=datetime.strptime(assigned_date, '%Y-%m-%d').date()
        )
        db.session.add(staff_shift)
        db.session.commit()
        
        return jsonify({
            'message': 'Shift assigned successfully',
            'staff_shift': staff_shift.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/staff-shifts/<int:assignment_id>', methods=['DELETE'])
def remove_shift_assignment(assignment_id):
    try:
        if not require_admin():
            return jsonify({'error': 'Admin access required'}), 403
        
        staff_shift = StaffShift.query.get(assignment_id)
        if not staff_shift:
            return jsonify({'error': 'Shift assignment not found'}), 404
        
        db.session.delete(staff_shift)
        db.session.commit()
        
        return jsonify({'message': 'Shift assignment removed successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Attendance routes
@staff_bp.route('/attendance', methods=['GET'])
def get_attendance():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        date_param = request.args.get('date')
        staff_id = request.args.get('staff_id')
        
        query = Attendance.query
        
        if date_param:
            query_date = datetime.strptime(date_param, '%Y-%m-%d').date()
            query = query.filter(Attendance.date == query_date)
        
        if staff_id:
            query = query.filter(Attendance.staff_id == staff_id)
        
        attendance_records = query.all()
        
        return jsonify({
            'attendance': [att.to_dict() for att in attendance_records]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/attendance/check-in', methods=['POST'])
def check_in():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        # Get current user's staff profile
        current_user = User.query.get(session['user_id'])
        if not current_user or not current_user.staff_profile:
            return jsonify({'error': 'Staff profile not found'}), 404
        
        staff = current_user.staff_profile[0]
        today = date.today()
        
        # Check if already checked in today
        existing_attendance = Attendance.query.filter_by(
            staff_id=staff.id,
            date=today
        ).first()
        
        if existing_attendance and existing_attendance.check_in:
            return jsonify({'error': 'Already checked in today'}), 400
        
        if existing_attendance:
            existing_attendance.check_in = datetime.now()
            existing_attendance.status = 'present'
        else:
            attendance = Attendance(
                staff_id=staff.id,
                date=today,
                check_in=datetime.now(),
                status='present'
            )
            db.session.add(attendance)
        
        db.session.commit()
        
        return jsonify({'message': 'Checked in successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/attendance/check-out', methods=['POST'])
def check_out():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        # Get current user's staff profile
        current_user = User.query.get(session['user_id'])
        if not current_user or not current_user.staff_profile:
            return jsonify({'error': 'Staff profile not found'}), 404
        
        staff = current_user.staff_profile[0]
        today = date.today()
        
        # Find today's attendance record
        attendance = Attendance.query.filter_by(
            staff_id=staff.id,
            date=today
        ).first()
        
        if not attendance or not attendance.check_in:
            return jsonify({'error': 'Must check in first'}), 400
        
        if attendance.check_out:
            return jsonify({'error': 'Already checked out today'}), 400
        
        attendance.check_out = datetime.now()
        db.session.commit()
        
        return jsonify({'message': 'Checked out successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@staff_bp.route('/attendance/status', methods=['GET'])
def get_attendance_status():
    try:
        if not require_auth():
            return jsonify({'error': 'Authentication required'}), 401
        
        # Get current user's staff profile
        current_user = User.query.get(session['user_id'])
        if not current_user or not current_user.staff_profile:
            return jsonify({'error': 'Staff profile not found'}), 404
        
        staff = current_user.staff_profile[0]
        today = date.today()
        
        # Find today's attendance record
        attendance = Attendance.query.filter_by(
            staff_id=staff.id,
            date=today
        ).first()
        
        # Find today's shift assignment
        shift_assignment = StaffShift.query.filter_by(
            staff_id=staff.id,
            assigned_date=today
        ).first()
        
        return jsonify({
            'attendance': attendance.to_dict() if attendance else None,
            'shift_assignment': shift_assignment.to_dict() if shift_assignment else None,
            'can_check_in': not (attendance and attendance.check_in),
            'can_check_out': attendance and attendance.check_in and not attendance.check_out
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

