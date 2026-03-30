import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function SendMoney({ onSuccess, currentBalance }) {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/user/users');
      setUsers(response.users);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    if (!selectedUser) return toast.error('Select a recipient');
    if (!amount || amount <= 0) return toast.error('Enter valid amount');
    if (amount > currentBalance) return toast.error('Insufficient balance');

    setLoading(true);
    try {
      await api.post('/user/transfer', {
        to: selectedUser._id,
        amount: parseFloat(amount)
      });
      toast.success('Transfer successful!');
      setSelectedUser(null);
      setAmount('');
      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-xl font-bold mb-4">Send Money</h2>
      
      <form onSubmit={handleTransfer} className="space-y-4">
        <div>
          <select
            value={selectedUser?._id || ''}
            onChange={(e) => {
              const user = users.find(u => u._id === e.target.value);
              setSelectedUser(user);
            }}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">Select Recipient</option>
            {users.map(user => (
              <option key={user._id} value={user._id}>{user.username}</option>
            ))}
          </select>
        </div>

        <div>
          <input
            type="number"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading || !selectedUser || !amount}
          className="w-full py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? 'Processing...' : `Send ₹${amount || 0}`}
        </button>
      </form>
    </div>
  );
}