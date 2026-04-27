import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2 } from 'lucide-react';

const AddSkills = () => {
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState('');
  const [skillType, setSkillType] = useState('teach');

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      const res = await axios.get('/api/skills/my-skills');
      setSkills(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    try {
      await axios.post('/api/skills/add-skill', {
        skillName: newSkill,
        type: skillType
      });
      setNewSkill('');
      fetchSkills();
    } catch (error) {
      console.error(error);
    }
  };

  const teachSkills = skills.filter(s => s.type === 'teach');
  const learnSkills = skills.filter(s => s.type === 'learn');

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Your Skill Profile</h1>
        <p className="mt-3 text-lg text-gray-500">Add the skills you can teach and the ones you want to learn.</p>
      </div>

      <div className="card bg-indigo-50 border-indigo-100">
        <form onSubmit={handleAddSkill} className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-sm font-semibold text-gray-700 mb-1">Skill Name</label>
            <input
              type="text"
              placeholder="e.g. Python, UI/UX Design..."
              className="input-field bg-white"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
            />
          </div>
          <div className="w-full sm:w-48">
            <label className="block text-sm font-semibold text-gray-700 mb-1">Type</label>
            <select
              className="input-field bg-white"
              value={skillType}
              onChange={(e) => setSkillType(e.target.value)}
            >
              <option value="teach">I can teach</option>
              <option value="learn">I want to learn</option>
            </select>
          </div>
          <button type="submit" className="btn-primary flex items-center justify-center w-full sm:w-auto mt-4 sm:mt-0">
            <Plus className="w-5 h-5 mr-1" />
            Add Skill
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
        <div className="card">
          <div className="flex items-center mb-6">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mr-4">
              <span className="text-xl text-green-600 font-bold">↑</span>
            </div>
            <h2 className="text-xl font-bold text-gray-900">Skills I Can Teach</h2>
          </div>
          {teachSkills.length === 0 ? (
            <p className="text-gray-500 text-center py-6">You haven't added any skills to teach yet.</p>
          ) : (
            <ul className="space-y-3">
              {teachSkills.map(skill => (
                <li key={skill._id} className="flex justify-between items-center bg-gray-50 px-4 py-3 rounded-lg border border-gray-100">
                  <span className="font-medium text-gray-700 capitalize">{skill.skillName}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <div className="flex items-center mb-6">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-4">
              <span className="text-xl text-blue-600 font-bold">↓</span>
            </div>
            <h2 className="text-xl font-bold text-gray-900">Skills I Want To Learn</h2>
          </div>
          {learnSkills.length === 0 ? (
            <p className="text-gray-500 text-center py-6">You haven't added any skills you want to learn yet.</p>
          ) : (
            <ul className="space-y-3">
              {learnSkills.map(skill => (
                <li key={skill._id} className="flex justify-between items-center bg-gray-50 px-4 py-3 rounded-lg border border-gray-100">
                  <span className="font-medium text-gray-700 capitalize">{skill.skillName}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddSkills;
