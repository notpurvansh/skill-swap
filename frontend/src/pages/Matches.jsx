import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { UserPlus, Star, Info } from 'lucide-react';

const Matches = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sentRequests, setSentRequests] = useState(new Set());

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      const res = await axios.get('/api/matches/get-matches');
      setMatches(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendRequest = async (userId, matchedSkills) => {
    try {
      await axios.post('/api/connections/send-request', {
        receiverId: userId,
        matchedSkills: matchedSkills
      });
      setSentRequests(new Set([...sentRequests, userId]));
    } catch (error) {
      console.error('Error sending request', error);
      alert(error.response?.data?.message || 'Failed to send request');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Perfect Matches</h1>
        <p className="text-gray-600">Based on your complementary skills, here are people you can connect with.</p>
      </div>

      {matches.length === 0 ? (
        <div className="card text-center py-16">
          <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <Info className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">No matches found</h3>
          <p className="text-gray-500 max-w-sm mx-auto">
            We couldn't find a two-way match right now. Try adding more skills you can teach or want to learn!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {matches.map(match => {
            const allMatchedSkills = [...new Set([...match.theyTeachIWant, ...match.theyWantITeach])];
            
            return (
              <div key={match.userId} className="card flex flex-col h-full transform hover:-translate-y-1 transition-transform duration-200 hover:shadow-md">
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-xl text-gray-900">{match.name}</h3>
                      <p className="text-sm text-gray-500">{match.bio || "No bio provided"}</p>
                    </div>
                    <div className="bg-yellow-100 text-yellow-600 p-2 rounded-full">
                      <Star className="w-5 h-5 fill-current" />
                    </div>
                  </div>

                  <div className="space-y-4 mb-6">
                    <div>
                      <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">They can teach you</div>
                      <div className="flex flex-wrap gap-2">
                        {match.theyTeachIWant.map(s => (
                          <span key={s} className="px-2.5 py-1 rounded-md text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">They want to learn</div>
                      <div className="flex flex-wrap gap-2">
                        {match.theyWantITeach.map(s => (
                          <span key={s} className="px-2.5 py-1 rounded-md text-xs font-medium bg-green-50 text-green-700 border border-green-100">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 mt-auto">
                  <button 
                    onClick={() => handleSendRequest(match.userId, allMatchedSkills)}
                    disabled={sentRequests.has(match.userId)}
                    className={`w-full flex items-center justify-center py-2.5 rounded-lg font-medium transition-colors ${
                      sentRequests.has(match.userId) 
                        ? 'bg-gray-100 text-gray-500 cursor-not-allowed' 
                        : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'
                    }`}
                  >
                    {sentRequests.has(match.userId) ? (
                      'Request Sent'
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4 mr-2" />
                        Send Connection Request
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Matches;
