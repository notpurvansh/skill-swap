import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Check, X, User } from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchConnections();
  }, []);

  const fetchConnections = async () => {
    try {
      const res = await axios.get('/api/connections/my-connections');
      setConnections(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await axios.post('/api/connections/update-status', { connectionId: id, status });
      fetchConnections();
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return <div>Loading...</div>;

  const incomingRequests = connections.filter(c => c.receiverId._id === user.id && c.status === 'pending');
  const activeConnections = connections.filter(c => c.status === 'accepted');

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white shadow-lg">
        <h1 className="text-3xl font-bold mb-2">Welcome to your Dashboard, {user.name}!</h1>
        <p className="text-indigo-100 max-w-2xl">
          Here you can manage your connection requests and see the people you've successfully matched with.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-gray-900 flex items-center">
            <span className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mr-3">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-orange-500"></span>
              </span>
            </span>
            Incoming Requests
          </h2>
          
          {incomingRequests.length === 0 ? (
            <div className="card text-center py-12 text-gray-500">
              No new connection requests at the moment.
            </div>
          ) : (
            <div className="space-y-4">
              {incomingRequests.map(req => (
                <div key={req._id} className="card hover:border-indigo-100 transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg text-gray-900">{req.senderId.name}</h3>
                      <p className="text-sm text-gray-500 mb-3">{req.senderId.email}</p>
                      <div className="bg-indigo-50 text-indigo-700 text-xs font-medium px-2.5 py-1 rounded-full inline-block">
                        Matched Skills: {req.matchedSkills.join(', ')}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => handleUpdateStatus(req._id, 'accepted')}
                        className="p-2 bg-green-50 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                        title="Accept"
                      >
                        <Check className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => handleUpdateStatus(req._id, 'rejected')}
                        className="p-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                        title="Reject"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-bold text-gray-900 flex items-center">
            <span className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
              <User className="w-4 h-4" />
            </span>
            My Connections
          </h2>
          
          {activeConnections.length === 0 ? (
            <div className="card text-center py-12 text-gray-500">
              You don't have any active connections yet. Head over to the Matches tab!
            </div>
          ) : (
            <div className="space-y-4">
              {activeConnections.map(conn => {
                const partner = conn.senderId._id === user.id ? conn.receiverId : conn.senderId;
                return (
                  <div key={conn._id} className="card border-l-4 border-l-green-500">
                    <h3 className="font-semibold text-lg text-gray-900">{partner.name}</h3>
                    <p className="text-sm text-gray-600 mb-2">{partner.email}</p>
                    <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold mt-4 mb-2">Matched On</div>
                    <div className="flex flex-wrap gap-2">
                      {conn.matchedSkills.map(skill => (
                        <span key={skill} className="bg-gray-100 text-gray-700 text-xs px-2.5 py-1 rounded-md font-medium border border-gray-200">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
