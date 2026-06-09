import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiEdit2, FiTrash2, FiLogOut, FiPlus, FiX } from 'react-icons/fi';
import './Admin.css';

const Admin = () => {
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);
  const [formData, setFormData] = useState({
    restaurantName: '',
    category: 'مطعم',
    dataParagraph: '',
    faqQuestion: '',
    faqAnswer: ''
  });
  const [faqs, setFaqs] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/login');
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const response = await fetch('https://ai-backend-2ibc.onrender.com/api/questions');
      const data = await response.json();
      setRestaurants(data);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        restaurantName: formData.restaurantName,
        category: formData.category,
        dataParagraph: formData.dataParagraph,
        faqs: faqs
      };

      if (editingId) {
        await fetch(`https://ai-backend-2ibc.onrender.com/api/questions/${editingId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });
      } else {
        await fetch('https://ai-backend-2ibc.onrender.com/api/questions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });
      }

      setFormData({
        restaurantName: '',
        category: 'مطعم',
        dataParagraph: '',
        faqQuestion: '',
        faqAnswer: ''
      });
      setFaqs([]);
      setEditingId(null);
      fetchRestaurants();
    } catch (error) {
      console.error('Error saving restaurant:', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`https://ai-backend-2ibc.onrender.com/api/questions/${id}`, {
        method: 'DELETE'
      });
      fetchRestaurants();
    } catch (error) {
      console.error('Error deleting restaurant:', error);
    }
  };

  const handleEdit = (restaurant) => {
    setFormData({
      restaurantName: restaurant.restaurantName,
      category: restaurant.category,
      dataParagraph: restaurant.dataParagraph,
      faqQuestion: '',
      faqAnswer: ''
    });
    setFaqs(restaurant.faqs || []);
    setEditingId(restaurant._id);
  };

  const handleCancelEdit = () => {
    setFormData({
      restaurantName: '',
      category: 'مطعم',
      dataParagraph: '',
      faqQuestion: '',
      faqAnswer: ''
    });
    setFaqs([]);
    setEditingId(null);
  };

  const handleAddFaq = () => {
    if (formData.faqQuestion && formData.faqAnswer) {
      setFaqs([...faqs, { question: formData.faqQuestion, answer: formData.faqAnswer }]);
      setFormData({ ...formData, faqQuestion: '', faqAnswer: '' });
    }
  };

  const handleRemoveFaq = (index) => {
    setFaqs(faqs.filter((_, i) => i !== index));
  };

  return (
    <div className="admin-container" dir="rtl">
      <div className="admin-header">
        <h1 className="admin-title">لوحة إدارة البيانات</h1>
        <button onClick={handleLogout} className="logout-btn">
          <FiLogOut /> خروج
        </button>
      </div>

      <form className="question-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="restaurantName">اسم المطعم</label>
          <input
            type="text"
            id="restaurantName"
            value={formData.restaurantName}
            onChange={(e) => setFormData({ ...formData, restaurantName: e.target.value })}
            placeholder="أدخل اسم المطعم..."
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="category">التصنيف</label>
          <select
            id="category"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            required
          >
            <option value="مطعم">مطعم</option>
            <option value="كافيه">كافيه</option>
            <option value="فندق">فندق</option>
            <option value="أخرى">أخرى</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="dataParagraph">بيانات المطعم</label>
          <textarea
            id="dataParagraph"
            value={formData.dataParagraph}
            onChange={(e) => setFormData({ ...formData, dataParagraph: e.target.value })}
            placeholder="أدخل بيانات ومعلومات المطعم..."
            rows="8"
            required
          />
        </div>

        <div className="form-group">
          <label>الأسئلة الشائعة (اختياري)</label>
          <div className="faq-inputs">
            <input
              type="text"
              value={formData.faqQuestion}
              onChange={(e) => setFormData({ ...formData, faqQuestion: e.target.value })}
              placeholder="السؤال"
            />
            <input
              type="text"
              value={formData.faqAnswer}
              onChange={(e) => setFormData({ ...formData, faqAnswer: e.target.value })}
              placeholder="الجواب"
            />
            <button type="button" className="add-faq-btn" onClick={handleAddFaq}>
              <FiPlus />
            </button>
          </div>
          {faqs.length > 0 && (
            <div className="faqs-list">
              {faqs.map((faq, index) => (
                <div key={index} className="faq-item">
                  <span><strong>س:</strong> {faq.question}</span>
                  <span><strong>ج:</strong> {faq.answer}</span>
                  <button type="button" className="remove-faq-btn" onClick={() => handleRemoveFaq(index)}>
                    <FiX />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="form-buttons">
          <button type="submit" className="submit-btn">
            {editingId ? 'تحديث' : 'إضافة'}
          </button>
          {editingId && (
            <button type="button" className="cancel-btn" onClick={handleCancelEdit}>
              إلغاء
            </button>
          )}
        </div>
      </form>

      <div className="questions-list">
        <h2 className="list-title">المطاعم المحفوظة ({restaurants.length})</h2>

        {restaurants.length === 0 ? (
          <p className="no-questions">لا توجد مطاعم محفوظة</p>
        ) : (
          <div className="questions-grid">
            {restaurants.map((restaurant) => (
              <div key={restaurant._id} className="question-card">
                <div className="question-header">
                  <span className="question-number">#{restaurants.indexOf(restaurant) + 1}</span>
                  <span className="question-date">
                    {new Date(restaurant.createdAt).toLocaleDateString('ar-EG')}
                  </span>
                </div>
                <div className="question-content">
                  <h3 className="question-text">{restaurant.restaurantName}</h3>
                  <p className="answer-text">{restaurant.category}</p>
                  <p className="answer-text" style={{ fontSize: '0.9em', color: '#666' }}>
                    {restaurant.dataParagraph.substring(0, 150)}...
                  </p>
                  {restaurant.faqs && restaurant.faqs.length > 0 && (
                    <p className="answer-text" style={{ fontSize: '0.85em', color: '#888' }}>
                      {restaurant.faqs.length} أسئلة شائعة
                    </p>
                  )}
                </div>
                <div className="question-actions">
                  <button className="edit-btn" onClick={() => handleEdit(restaurant)}>
                    <FiEdit2 /> تعديل
                  </button>
                  <button className="delete-btn" onClick={() => handleDelete(restaurant._id)}>
                    <FiTrash2 /> حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
