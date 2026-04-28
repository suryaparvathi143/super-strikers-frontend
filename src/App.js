import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';
import Navbar from './components/Navbar';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Tournaments from './pages/Tournaments';
import TournamentDetail from './pages/TournamentDetail';
import MatchDetail from './pages/MatchDetail';
import Players from './pages/Players';
import Profile from './pages/Profile';

import AdminDashboard from './pages/admin/AdminDashboard';
import ManageTournaments from './pages/admin/ManageTournaments';
import ManageMatches from './pages/admin/ManageMatches';
import SelectPlayers from './pages/admin/SelectPlayers';
import AdminPlayers from './pages/admin/AdminPlayers';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/tournaments" element={<Tournaments />} />
          <Route path="/tournaments/:id" element={<TournamentDetail />} />
          <Route path="/matches/:id" element={<MatchDetail />} />
          <Route path="/players" element={<Players />} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/tournaments" element={<AdminRoute><ManageTournaments /></AdminRoute>} />
          <Route path="/admin/tournaments/:tournamentId/matches" element={<AdminRoute><ManageMatches /></AdminRoute>} />
          <Route path="/admin/matches/:matchId/select" element={<AdminRoute><SelectPlayers /></AdminRoute>} />
          <Route path="/admin/players" element={<AdminRoute><AdminPlayers /></AdminRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
