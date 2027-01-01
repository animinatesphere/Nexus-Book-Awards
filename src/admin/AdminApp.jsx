import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminAuthProvider } from './AdminAuth';
import AdminLogin from './AdminLogin';
import AdminLayout from './AdminLayout';
import Dashboard from './Dashboard';
import Submissions from './Submissions';
import SubmissionDetail from './SubmissionDetail';
import Messages from './Messages';
import MessageDetail from './MessageDetail';
import Subscribers from './Subscribers';
import Judges from './Judges';
import EmailLog from './EmailLog';
import Settings from './Settings';

export default function AdminApp() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="login" element={<AdminLogin />} />
        <Route element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="submissions" element={<Submissions />} />
          <Route path="submissions/:id" element={<SubmissionDetail />} />
          <Route path="messages" element={<Messages />} />
          <Route path="messages/:id" element={<MessageDetail />} />
          <Route path="judges" element={<Judges />} />
          <Route path="subscribers" element={<Subscribers />} />
          <Route path="emails" element={<EmailLog />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </AdminAuthProvider>
  );
}
