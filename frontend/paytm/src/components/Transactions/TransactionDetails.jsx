import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';

export default function TransactionDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransaction();
  }, [id]);

  const fetchTransaction = async () => {
    try {
      const response = await api.get(`/transactions/${id}`);
      setTransaction(response.transaction);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  if (!transaction) {
    return <div className="text-center py-8">Transaction not found</div>;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={() => navigate('/transactions')}
        className="mb-4 text-blue-600 hover:text-blue-700"
      >
        ← Back to Transactions
      </button>

      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold mb-6">Transaction Details</h1>
        
        <div className="space-y-4">
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-600">Transaction ID:</span>
            <span className="font-mono text-sm">{transaction.transactionId}</span>
          </div>
          
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-600">Amount:</span>
            <span className="font-bold text-lg text-green-600">₹{transaction.amount}</span>
          </div>
          
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-600">From:</span>
            <span>{transaction.from?.username || 'Unknown'}</span>
          </div>
          
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-600">To:</span>
            <span>{transaction.to?.username || 'Unknown'}</span>
          </div>
          
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-600">Status:</span>
            <span className={`px-2 py-1 rounded text-sm ${
              transaction.status === 'completed' 
                ? 'bg-green-100 text-green-700' 
                : 'bg-red-100 text-red-700'
            }`}>
              {transaction.status}
            </span>
          </div>
          
          <div className="flex justify-between py-2 border-b">
            <span className="text-gray-600">Date:</span>
            <span>{new Date(transaction.createdAt).toLocaleString()}</span>
          </div>
          
          {transaction.description && (
            <div className="flex justify-between py-2 border-b">
              <span className="text-gray-600">Description:</span>
              <span>{transaction.description}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}