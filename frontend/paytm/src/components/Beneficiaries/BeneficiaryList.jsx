import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function BeneficiaryList() {
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newBeneficiary, setNewBeneficiary] = useState({ userId: '', nickname: '' });
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchBeneficiaries();
    fetchUsers();
  }, []);

  const fetchBeneficiaries = async () => {
    try {
      const response = await api.get('/user/beneficiaries');
      setBeneficiaries(response.beneficiaries);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await api.get('/user/users');
      setUsers(response.users);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const addBeneficiary = async (e) => {
    e.preventDefault();
    try {
      await api.post('/user/beneficiaries', newBeneficiary);
      toast.success('Beneficiary added');
      setShowAddModal(false);
      setNewBeneficiary({ userId: '', nickname: '' });
      fetchBeneficiaries();
    } catch (error) {
      toast.error('Failed to add beneficiary');
    }
  };

  const removeBeneficiary = async (id) => {
    if (window.confirm('Remove this beneficiary?')) {
      try {
        await api.delete(`/user/beneficiaries/${id}`);
        toast.success('Beneficiary removed');
        fetchBeneficiaries();
      } catch (error) {
        toast.error('Failed to remove');
      }
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Beneficiaries</h1>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Add Beneficiary
        </button>
      </div>

      {beneficiaries.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
          No beneficiaries added yet
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {beneficiaries.map((ben) => (
            <div key={ben._id} className="bg-white rounded-lg shadow p-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-lg">{ben.nickname || ben.beneficiaryId?.username}</h3>
                  <p className="text-gray-600 text-sm">ID: {ben.beneficiaryId?._id}</p>
                </div>
                <button
                  onClick={() => removeBeneficiary(ben._id)}
                  className="text-red-500 hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 w-96">
            <h2 className="text-xl font-bold mb-4">Add Beneficiary</h2>
            <form onSubmit={addBeneficiary}>
              <select
                className="w-full px-3 py-2 border rounded-lg mb-3"
                value={newBeneficiary.userId}
                onChange={(e) => setNewBeneficiary({ ...newBeneficiary, userId: e.target.value })}
                required
              >
                <option value="">Select User</option>
                {users.map(user => (
                  <option key={user._id} value={user._id}>{user.username}</option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Nickname (optional)"
                className="w-full px-3 py-2 border rounded-lg mb-4"
                value={newBeneficiary.nickname}
                onChange={(e) => setNewBeneficiary({ ...newBeneficiary, nickname: e.target.value })}
              />
              <div className="flex gap-2">
                <button type="submit" className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg">
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-300 rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}