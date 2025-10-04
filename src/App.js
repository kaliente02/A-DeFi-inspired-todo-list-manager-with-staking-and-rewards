import React, { useState, useEffect } from 'react';
import { CheckCircle2, Circle, Trash2, Plus, TrendingUp, Coins, Target, Zap } from 'lucide-react';

export default function DeFiTodoManager() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('defi_tasks');
    return saved ? JSON.parse(saved) : [];
  });
  const [newTask, setNewTask] = useState('');
  const [stake, setStake] = useState(10);
  const [balance, setBalance] = useState(() => {
    const saved = localStorage.getItem('defi_balance');
    return saved ? parseFloat(saved) : 1000;
  });
  const [totalEarned, setTotalEarned] = useState(() => {
    const saved = localStorage.getItem('defi_earned');
    return saved ? parseFloat(saved) : 0;
  });
  const [streak, setStreak] = useState(() => {
    const saved = localStorage.getItem('defi_streak');
    return saved ? parseInt(saved) : 0;
  });
  const [lastCompletedDate, setLastCompletedDate] = useState(() => {
    return localStorage.getItem('defi_last_date');
  });

  useEffect(() => {
    localStorage.setItem('defi_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('defi_balance', balance.toString());
  }, [balance]);

  useEffect(() => {
    localStorage.setItem('defi_earned', totalEarned.toString());
  }, [totalEarned]);

  useEffect(() => {
    localStorage.setItem('defi_streak', streak.toString());
  }, [streak]);

  useEffect(() => {
    if (lastCompletedDate) {
      localStorage.setItem('defi_last_date', lastCompletedDate);
    }
  }, [lastCompletedDate]);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const priorities = {
    low: { multiplier: 1, color: 'bg-blue-500', label: 'Low' },
    medium: { multiplier: 1.5, color: 'bg-yellow-500', label: 'Medium' },
    high: { multiplier: 2, color: 'bg-red-500', label: 'High' }
  };

  const addTask = () => {
    if (newTask.trim() && stake > 0 && balance >= stake) {
      const task = {
        id: Date.now(),
        text: newTask,
        completed: false,
        stake: stake,
        priority: 'medium',
        createdAt: new Date().toISOString()
      };
      setTasks([...tasks, task]);
      setBalance(balance - stake);
      setNewTask('');
    }
  };

  const completeTask = (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (task && !task.completed) {
      const reward = task.stake * priorities[task.priority].multiplier * (1 + streak * 0.1);
      const roundedReward = Math.round(reward * 100) / 100;
      
      setTasks(tasks.map(t => 
        t.id === taskId ? { ...t, completed: true } : t
      ));
      setBalance(balance + roundedReward);
      setTotalEarned(totalEarned + roundedReward);
      
      const today = new Date().toDateString();
      if (lastCompletedDate === today) {
        // Already completed today
      } else if (lastCompletedDate === new Date(Date.now() - 86400000).toDateString()) {
        setStreak(streak + 1);
        setLastCompletedDate(today);
      } else {
        setStreak(1);
        setLastCompletedDate(today);
      }
    }
  };

  const deleteTask = (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (task && !task.completed) {
      setBalance(balance + task.stake);
    }
    setTasks(tasks.filter(t => t.id !== taskId));
  };

  const changePriority = (taskId) => {
    const priorityOrder = ['low', 'medium', 'high'];
    setTasks(tasks.map(t => {
      if (t.id === taskId && !t.completed) {
        const currentIndex = priorityOrder.indexOf(t.priority);
        const nextIndex = (currentIndex + 1) % priorityOrder.length;
        return { ...t, priority: priorityOrder[nextIndex] };
      }
      return t;
    }));
  };

  const activeTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);
  const stakedAmount = activeTasks.reduce((sum, t) => sum + t.stake, 0);
  const potentialReward = activeTasks.reduce((sum, t) => 
    sum + (t.stake * priorities[t.priority].multiplier * (1 + streak * 0.1)), 0
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4 md:p-6">
      <div className="max-w-4xl mx-auto pb-20">
        <div className="text-center mb-6 md:mb-8">
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-2 flex items-center justify-center gap-2 md:gap-3">
            <Zap className="text-yellow-400" size={36} />
            DeFi Todo Manager
          </h1>
          <p className="text-sm md:text-base text-purple-200">Stake tokens on tasks, earn rewards for completion</p>
        </div>

        <div className="grid grid-cols-2 gap-3 md:gap-4 mb-6 md:mb-8">
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 md:p-4 border border-white/20">
            <div className="flex items-center gap-1 md:gap-2 text-green-400 mb-1">
              <Coins size={16} className="md:w-5 md:h-5" />
              <span className="text-xs md:text-sm font-medium">Balance</span>
            </div>
            <div className="text-xl md:text-2xl font-bold text-white">{balance.toFixed(0)}</div>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 md:p-4 border border-white/20">
            <div className="flex items-center gap-1 md:gap-2 text-yellow-400 mb-1">
              <Target size={16} className="md:w-5 md:h-5" />
              <span className="text-xs md:text-sm font-medium">Staked</span>
            </div>
            <div className="text-xl md:text-2xl font-bold text-white">{stakedAmount.toFixed(0)}</div>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 md:p-4 border border-white/20">
            <div className="flex items-center gap-1 md:gap-2 text-blue-400 mb-1">
              <TrendingUp size={16} className="md:w-5 md:h-5" />
              <span className="text-xs md:text-sm font-medium">Total Earned</span>
            </div>
            <div className="text-xl md:text-2xl font-bold text-white">{totalEarned.toFixed(0)}</div>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 md:p-4 border border-white/20">
            <div className="flex items-center gap-1 md:gap-2 text-orange-400 mb-1">
              <Zap size={16} className="md:w-5 md:h-5" />
              <span className="text-xs md:text-sm font-medium">Streak</span>
            </div>
            <div className="text-xl md:text-2xl font-bold text-white">{streak} days</div>
            <div className="text-xs text-purple-200 mt-1">+{(streak * 10).toFixed(0)}% bonus</div>
          </div>
        </div>

        {activeTasks.length > 0 && (
          <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-md rounded-xl p-3 md:p-4 mb-4 md:mb-6 border border-green-500/30">
            <div className="text-green-300 font-semibold text-sm md:text-base mb-1">Potential Rewards</div>
            <div className="text-2xl md:text-3xl font-bold text-white">
              {potentialReward.toFixed(0)} tokens
            </div>
            <div className="text-xs md:text-sm text-green-200 mt-1">
              Complete all tasks to earn this amount
            </div>
          </div>
        )}

        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 md:p-6 mb-4 md:mb-6 border border-white/20">
          <div className="flex flex-col md:flex-row gap-3">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addTask()}
              placeholder="Enter your task..."
              className="flex-1 px-4 py-3 rounded-lg bg-white/10 border border-white/30 text-white placeholder-purple-300 focus:outline-none focus:border-purple-400 text-sm md:text-base"
            />
            <div className="flex gap-3">
              <input
                type="number"
                value={stake}
                onChange={(e) => setStake(Math.max(1, parseInt(e.target.value) || 1))}
                min="1"
                className="w-20 md:w-24 px-3 md:px-4 py-3 rounded-lg bg-white/10 border border-white/30 text-white focus:outline-none focus:border-purple-400 text-sm md:text-base"
                placeholder="Stake"
              />
              <button
                onClick={addTask}
                disabled={!newTask.trim() || balance < stake}
                className="px-4 md:px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 text-sm md:text-base"
              >
                <Plus size={18} className="md:w-5 md:h-5" />
                Add
              </button>
            </div>
          </div>
          <div className="text-xs md:text-sm text-purple-200 mt-2">
            Stake tokens on this task. Complete it to earn rewards!
          </div>
        </div>

        {activeTasks.length > 0 && (
          <div className="mb-6">
            <h2 className="text-xl md:text-2xl font-bold text-white mb-3 md:mb-4">Active Tasks ({activeTasks.length})</h2>
            <div className="space-y-3">
              {activeTasks.map(task => (
                <div
                  key={task.id}
                  className="bg-white/10 backdrop-blur-md rounded-xl p-3 md:p-4 border border-white/20 hover:bg-white/15 transition-all"
                >
                  <div className="flex items-start gap-3 md:gap-4">
                    <button
                      onClick={() => completeTask(task.id)}
                      className="flex-shrink-0 text-purple-300 hover:text-green-400 transition-colors mt-1"
                    >
                      <Circle size={24} className="md:w-7 md:h-7" />
                    </button>
                    
                    <div className="flex-1 min-w-0">
                      <div className="text-white font-medium mb-2 text-sm md:text-base break-words">{task.text}</div>
                      <div className="flex flex-wrap items-center gap-2 text-xs md:text-sm">
                        <button
                          onClick={() => changePriority(task.id)}
                          className={`${priorities[task.priority].color} text-white px-2 py-1 rounded text-xs font-semibold hover:opacity-80 transition-opacity`}
                        >
                          {priorities[task.priority].label}
                        </button>
                        <span className="text-yellow-400 flex items-center gap-1">
                          <Coins size={12} className="md:w-3.5 md:h-3.5" />
                          {task.stake}
                        </span>
                        <span className="text-green-400 flex items-center gap-1">
                          <TrendingUp size={12} className="md:w-3.5 md:h-3.5" />
                          {Math.round(task.stake * priorities[task.priority].multiplier * (1 + streak * 0.1))}
                        </span>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="flex-shrink-0 text-red-400 hover:text-red-300 transition-colors"
                    >
                      <Trash2 size={18} className="md:w-5 md:h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {completedTasks.length > 0 && (
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-white mb-3 md:mb-4">Completed ({completedTasks.length})</h2>
            <div className="space-y-3">
              {completedTasks.map(task => (
                <div
                  key={task.id}
                  className="bg-green-900/20 backdrop-blur-md rounded-xl p-3 md:p-4 border border-green-500/30"
                >
                  <div className="flex items-start gap-3 md:gap-4">
                    <CheckCircle2 className="flex-shrink-0 text-green-400 mt-1" size={24} />
                    <div className="flex-1 min-w-0">
                      <div className="text-white/70 font-medium line-through text-sm md:text-base break-words">{task.text}</div>
                      <div className="text-xs md:text-sm text-green-400 flex items-center gap-1 mt-1">
                        <Coins size={12} className="md:w-3.5 md:h-3.5" />
                        Earned: {Math.round(task.stake * priorities[task.priority].multiplier)} tokens
                      </div>
                    </div>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="flex-shrink-0 text-red-400 hover:text-red-300 transition-colors"
                    >
                      <Trash2 size={18} className="md:w-5 md:h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tasks.length === 0 && (
          <div className="text-center py-12">
            <Coins className="mx-auto text-purple-400 mb-4" size={48} />
            <p className="text-purple-200 text-sm md:text-lg">No tasks yet. Add your first task to start earning!</p>
          </div>
        )}
      </div>
    </div>
  );
}