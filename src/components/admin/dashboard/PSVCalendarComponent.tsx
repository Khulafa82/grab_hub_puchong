import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Users, X, Check } from 'lucide-react';
import { supabase } from '../../../lib/supabase';

interface PSVClass {
  id: string;
  class_date: string;
  class_time: string;
  location: string;
  max_capacity: number;
  current_capacity: number;
  instructor_name: string | null;
  notes: string | null;
}

interface Customer {
  id: string;
  full_name: string;
  mobile_number: string;
  email: string;
}

interface PSVEnrollment {
  id: string;
  customer_id: string;
  status: string;
  customers: Customer;
}

export default function PSVCalendarComponent() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [classes, setClasses] = useState<PSVClass[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showClassModal, setShowClassModal] = useState(false);
  const [selectedClass, setSelectedClass] = useState<PSVClass | null>(null);
  const [enrollments, setEnrollments] = useState<PSVEnrollment[]>([]);
  const [showNewClassForm, setShowNewClassForm] = useState(false);
  const [newClass, setNewClass] = useState({
    class_time: '',
    location: '',
    max_capacity: 20,
    instructor_name: '',
    notes: ''
  });

  useEffect(() => {
    fetchClasses();
  }, [currentDate]);

  const fetchClasses = async () => {
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

    const { data } = await supabase
      .from('psv_classes')
      .select('*')
      .gte('class_date', startOfMonth.toISOString().split('T')[0])
      .lte('class_date', endOfMonth.toISOString().split('T')[0])
      .order('class_date', { ascending: true });

    if (data) setClasses(data);
  };

  const fetchEnrollments = async (classId: string) => {
    const { data } = await supabase
      .from('psv_class_enrollments')
      .select('id, customer_id, status, customers(id, full_name, mobile_number, email)')
      .eq('psv_class_id', classId);

    if (data) setEnrollments(data as PSVEnrollment[]);
  };

  const handleDateClick = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    setSelectedDate(dateStr);
    const dayClasses = classes.filter(c => c.class_date === dateStr);

    if (dayClasses.length > 0) {
      setSelectedClass(dayClasses[0]);
      fetchEnrollments(dayClasses[0].id);
      setShowClassModal(true);
    } else {
      setShowNewClassForm(true);
    }
  };

  const createClass = async () => {
    if (!selectedDate) return;

    const { error } = await supabase
      .from('psv_classes')
      .insert([{
        class_date: selectedDate,
        ...newClass
      }]);

    if (!error) {
      fetchClasses();
      setShowNewClassForm(false);
      setNewClass({
        class_time: '',
        location: '',
        max_capacity: 20,
        instructor_name: '',
        notes: ''
      });
    }
  };

  const getDaysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const getClassesForDate = (date: Date | null) => {
    if (!date) return [];
    const dateStr = date.toISOString().split('T')[0];
    return classes.filter(c => c.class_date === dateStr);
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const days = getDaysInMonth();
  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Calendar className="w-6 h-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-800">PSV Calendar</h2>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={previousMonth}
            className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
          >
            &larr;
          </button>
          <span className="font-semibold text-lg">{monthName}</span>
          <button
            onClick={nextMonth}
            className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
          >
            &rarr;
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="text-center font-semibold text-gray-600 py-2">
            {day}
          </div>
        ))}

        {days.map((date, index) => {
          const dayClasses = date ? getClassesForDate(date) : [];
          const isToday = date?.toDateString() === new Date().toDateString();

          return (
            <div
              key={index}
              onClick={() => date && handleDateClick(date)}
              className={`min-h-24 border rounded-lg p-2 cursor-pointer transition-colors ${
                date ? 'hover:bg-blue-50' : 'bg-gray-50'
              } ${isToday ? 'border-blue-500 border-2' : 'border-gray-200'}`}
            >
              {date && (
                <>
                  <div className="font-semibold text-gray-700 mb-1">{date.getDate()}</div>
                  {dayClasses.map(cls => (
                    <div key={cls.id} className="bg-blue-100 text-blue-800 text-xs rounded px-2 py-1 mb-1">
                      <div className="font-medium">{cls.class_time}</div>
                      <div className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        <span>{cls.current_capacity}/{cls.max_capacity}</span>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          );
        })}
      </div>

      {showNewClassForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Create PSV Class</h3>
              <button onClick={() => setShowNewClassForm(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Date</label>
                <input
                  type="text"
                  value={selectedDate || ''}
                  disabled
                  className="w-full px-3 py-2 border rounded bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Time</label>
                <input
                  type="time"
                  value={newClass.class_time}
                  onChange={(e) => setNewClass({...newClass, class_time: e.target.value})}
                  className="w-full px-3 py-2 border rounded"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Location</label>
                <input
                  type="text"
                  value={newClass.location}
                  onChange={(e) => setNewClass({...newClass, location: e.target.value})}
                  className="w-full px-3 py-2 border rounded"
                  placeholder="Venue name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Max Capacity</label>
                <input
                  type="number"
                  value={newClass.max_capacity}
                  onChange={(e) => setNewClass({...newClass, max_capacity: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 border rounded"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Instructor</label>
                <input
                  type="text"
                  value={newClass.instructor_name}
                  onChange={(e) => setNewClass({...newClass, instructor_name: e.target.value})}
                  className="w-full px-3 py-2 border rounded"
                  placeholder="Optional"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Notes</label>
                <textarea
                  value={newClass.notes}
                  onChange={(e) => setNewClass({...newClass, notes: e.target.value})}
                  className="w-full px-3 py-2 border rounded"
                  rows={3}
                  placeholder="Optional"
                />
              </div>

              <button
                onClick={createClass}
                className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
              >
                <Plus className="w-4 h-4 inline mr-2" />
                Create Class
              </button>
            </div>
          </div>
        </div>
      )}

      {showClassModal && selectedClass && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">PSV Class Details</h3>
              <button onClick={() => setShowClassModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-6 space-y-2">
              <p><strong>Date:</strong> {selectedClass.class_date}</p>
              <p><strong>Time:</strong> {selectedClass.class_time}</p>
              <p><strong>Location:</strong> {selectedClass.location}</p>
              <p><strong>Capacity:</strong> {selectedClass.current_capacity}/{selectedClass.max_capacity}</p>
              {selectedClass.instructor_name && <p><strong>Instructor:</strong> {selectedClass.instructor_name}</p>}
              {selectedClass.notes && <p><strong>Notes:</strong> {selectedClass.notes}</p>}
            </div>

            <div>
              <h4 className="font-bold mb-3 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Enrolled Customers ({enrollments.length})
              </h4>

              {enrollments.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No enrollments yet</p>
              ) : (
                <div className="space-y-2">
                  {enrollments.map(enrollment => (
                    <div key={enrollment.id} className="border rounded p-3 flex justify-between items-center">
                      <div>
                        <p className="font-medium">{enrollment.customers.full_name}</p>
                        <p className="text-sm text-gray-600">{enrollment.customers.mobile_number}</p>
                        <p className="text-sm text-gray-600">{enrollment.customers.email}</p>
                      </div>
                      <span className={`px-3 py-1 rounded text-sm ${
                        enrollment.status === 'attended' ? 'bg-green-100 text-green-800' :
                        enrollment.status === 'missed' ? 'bg-red-100 text-red-800' :
                        enrollment.status === 'cancelled' ? 'bg-gray-100 text-gray-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {enrollment.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
