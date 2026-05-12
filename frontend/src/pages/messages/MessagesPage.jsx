import React, { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getConversations, getMessages, sendMessage } from '../../api/messages';
import { getUsers } from '../../api/admin';
import useAuthStore from '../../stores/authStore';
import { Send, Plus, MessageSquare, ArrowLeft } from 'lucide-react';
import { useForm } from 'react-hook-form';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import EmptyState from '../../components/ui/EmptyState';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

/**
 * Shared Messages Page — split panel with conversation list + message thread.
 * Used by both teachers and parents.
 */
export default function MessagesPage() {
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const [selectedConvo, setSelectedConvo] = useState(null);
  const [composeOpen, setComposeOpen] = useState(false);

  const { data: convoData, isLoading } = useQuery({
    queryKey: ['conversations'],
    queryFn: getConversations,
    refetchInterval: 15000,
  });

  const conversations = convoData?.conversations || [];

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Messages</h1>
          <p className="text-surface-500 mt-1">Communicate with {user?.role === 'teacher' ? 'parents' : 'teachers'}</p>
        </div>
        <Button onClick={() => setComposeOpen(true)}><Plus className="w-4 h-4" /> New Message</Button>
      </div>

      <Card className="overflow-hidden">
        <div className="flex h-[calc(100vh-14rem)] min-h-[500px]">
          {/* Conversation list */}
          <div className={`w-full md:w-80 border-r border-surface-200 flex flex-col ${selectedConvo ? 'hidden md:flex' : 'flex'}`}>
            <div className="px-4 py-3 border-b border-surface-100 bg-surface-50">
              <h3 className="font-semibold text-surface-700 text-sm">Conversations</h3>
            </div>
            <div className="flex-1 overflow-y-auto">
              {conversations.length === 0 ? (
                <div className="px-4 py-12 text-center text-sm text-surface-400">
                  <MessageSquare className="w-8 h-8 mx-auto mb-2 text-surface-300" />
                  No conversations yet
                </div>
              ) : (
                conversations.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedConvo(c)}
                    className={`w-full px-4 py-3 text-left hover:bg-surface-50 transition-colors border-b border-surface-50 cursor-pointer ${
                      selectedConvo?.id === c.id ? 'bg-primary-50 border-l-2 border-l-primary-500' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-semibold flex-shrink-0">
                        {c.other_user?.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-surface-900 truncate">{c.other_user?.name}</p>
                          {c.unread_count > 0 && (
                            <span className="w-5 h-5 bg-primary-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center flex-shrink-0">
                              {c.unread_count}
                            </span>
                          )}
                        </div>
                        {c.student && <p className="text-xs text-surface-400">Re: {c.student.name}</p>}
                        <p className="text-xs text-surface-500 truncate mt-0.5">{c.last_message?.body}</p>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Message thread */}
          <div className={`flex-1 flex flex-col ${selectedConvo ? 'flex' : 'hidden md:flex'}`}>
            {selectedConvo ? (
              <MessageThread
                conversation={selectedConvo}
                onBack={() => setSelectedConvo(null)}
              />
            ) : (
              <div className="flex-1 flex items-center justify-center text-surface-400">
                <div className="text-center">
                  <MessageSquare className="w-12 h-12 mx-auto mb-3 text-surface-300" />
                  <p className="text-sm">Select a conversation to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      <ComposeModal isOpen={composeOpen} onClose={() => setComposeOpen(false)} />
    </div>
  );
}

function MessageThread({ conversation, onBack }) {
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const [newMsg, setNewMsg] = useState('');
  const messagesEndRef = useRef(null);

  const { data } = useQuery({
    queryKey: ['messages', conversation.id],
    queryFn: () => getMessages(conversation.id),
    refetchInterval: 5000,
  });

  const sendMut = useMutation({
    mutationFn: sendMessage,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['messages', conversation.id] });
      qc.invalidateQueries({ queryKey: ['conversations'] });
      setNewMsg('');
    },
    onError: () => toast.error('Failed to send message'),
  });

  const messages = data?.messages || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!newMsg.trim()) return;
    sendMut.mutate({
      receiver_id: conversation.other_user?.id,
      student_id: conversation.student?.id || null,
      body: newMsg,
    });
  };

  return (
    <>
      {/* Thread header */}
      <div className="px-4 py-3 border-b border-surface-200 bg-surface-50 flex items-center gap-3">
        <button onClick={onBack} className="md:hidden p-1 rounded hover:bg-surface-200 cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-semibold">
          {conversation.other_user?.name?.charAt(0)?.toUpperCase()}
        </div>
        <div>
          <p className="font-medium text-surface-900 text-sm">{conversation.other_user?.name}</p>
          {conversation.student && <p className="text-xs text-surface-400">About: {conversation.student.name}</p>}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m) => {
          const isMine = m.sender_id === user?.id;
          return (
            <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${
                isMine
                  ? 'bg-primary-600 text-white rounded-br-md'
                  : 'bg-surface-100 text-surface-900 rounded-bl-md'
              }`}>
                {m.subject && <p className={`text-xs font-medium mb-1 ${isMine ? 'text-primary-200' : 'text-surface-500'}`}>{m.subject}</p>}
                <p className="text-sm whitespace-pre-wrap">{m.body}</p>
                <p className={`text-[10px] mt-1 ${isMine ? 'text-primary-200' : 'text-surface-400'}`}>
                  {formatDistanceToNow(new Date(m.created_at), { addSuffix: true })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="px-4 py-3 border-t border-surface-200 flex gap-2">
        <input
          type="text"
          value={newMsg}
          onChange={(e) => setNewMsg(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 rounded-full border border-surface-300 px-4 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
        />
        <Button type="submit" loading={sendMut.isPending} className="rounded-full px-4">
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </>
  );
}

function ComposeModal({ isOpen, onClose }) {
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const recipientRole = user?.role === 'teacher' ? 'parent' : 'teacher';
  const { data: usersData } = useQuery({
    queryKey: ['users', { role: recipientRole }],
    queryFn: () => getUsers({ role: recipientRole }),
    enabled: isOpen,
  });
  const recipients = usersData?.users || [];

  const sendMut = useMutation({
    mutationFn: sendMessage,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['conversations'] }); toast.success('Message sent!'); reset(); onClose(); },
    onError: (e) => toast.error(e.response?.data?.message || 'Failed'),
  });

  React.useEffect(() => { if (!isOpen) reset(); }, [isOpen, reset]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New Message">
      <form onSubmit={handleSubmit((d) => sendMut.mutate(d))} className="space-y-4">
        <Select label="To" {...register('receiver_id', { required: 'Required' })} error={errors.receiver_id?.message}
          options={[{ value: '', label: `Select a ${recipientRole}...` }, ...recipients.map(r => ({ value: r.id, label: `${r.name} (${r.email})` }))]} />
        <Input label="Subject (optional)" {...register('subject')} placeholder="e.g., Question about homework" />
        <div className="space-y-1">
          <label className="block text-sm font-medium text-surface-700">Message</label>
          <textarea {...register('body', { required: 'Required' })} rows={4} placeholder="Type your message..."
            className="block w-full rounded-lg border border-surface-300 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus:outline-none" />
          {errors.body && <p className="text-sm text-danger-600">{errors.body.message}</p>}
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={sendMut.isPending}>Send Message</Button>
        </div>
      </form>
    </Modal>
  );
}
