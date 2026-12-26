import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterTasks,
  formatTurkishDate,
  getDueDateInfo,
  getPasswordValidationError,
  getSubtaskProgress,
  getUserInitials,
  isValidEmailInput,
} from './taskUtils.ts';
import type { Task } from '../types';

test('formatTurkishDate formats ISO dates cleanly', () => {
  assert.equal(formatTurkishDate('2026-12-21'), '21 Ara 2026');
  assert.equal(formatTurkishDate('2026-01-05'), '5 Oca 2026');
});

test('getDueDateInfo classifies overdue, today, upcoming, normal, completed, and time', () => {
  assert.equal(getDueDateInfo(null, false, '2026-12-21').state, 'none');
  assert.equal(getDueDateInfo(null, false, '2026-12-21', '14:30').label, '14:30');
  assert.equal(getDueDateInfo('2026-12-19', false, '2026-12-21', '17:00').state, 'overdue');
  assert.equal(
    getDueDateInfo('2026-12-19', false, '2026-12-21', '17:00').label,
    'Gecikti · 19 Ara 2026 · 17:00',
  );
  assert.equal(getDueDateInfo('2026-12-21', false, '2026-12-21', '10:00').state, 'today');
  assert.equal(getDueDateInfo('2026-12-23', false, '2026-12-21').state, 'upcoming');
  assert.equal(getDueDateInfo('2026-12-30', false, '2026-12-21').state, 'normal');
  assert.equal(getDueDateInfo('2026-12-10', true, '2026-12-21').state, 'completed');
});

test('filterTasks filters by completion state and Turkish-aware search including assignee and location', () => {
  const tasks: Task[] = [
    {
      id: '1',
      boardId: 'b1',
      listId: 'l1',
      title: 'İstemci Sunumu Hazırla',
      description: 'Yönetim kurulu için slaytlar',
      priority: 'high',
      dueDate: null,
      dueTime: '10:00',
      location: 'Toplantı Odası A',
      assignee: 'Mert Demir',
      contactEmail: 'mert@ofis.com',
      coverImage: null,
      completed: false,
      position: 0,
      subtasks: [{ id: 's1', title: 'Rapor verilerini doğrula', completed: true }],
      createdAt: '',
      updatedAt: '',
    },
    {
      id: '2',
      boardId: 'b1',
      listId: 'l1',
      title: 'Test Senaryolarını Kapat',
      description: '',
      priority: 'low',
      dueDate: null,
      dueTime: null,
      location: '',
      assignee: '',
      contactEmail: '',
      coverImage: null,
      completed: true,
      position: 1,
      subtasks: [],
      createdAt: '',
      updatedAt: '',
    },
  ];

  assert.equal(filterTasks(tasks, '', 'all').length, 2);
  assert.equal(filterTasks(tasks, '', 'open').length, 1);
  assert.equal(filterTasks(tasks, '', 'completed').length, 1);
  assert.equal(filterTasks(tasks, 'istemci', 'all')[0].id, '1');
  assert.equal(filterTasks(tasks, 'rapor', 'open')[0].id, '1');
  assert.equal(filterTasks(tasks, 'mert', 'open')[0].id, '1');
  assert.equal(filterTasks(tasks, 'odası a', 'open')[0].id, '1');
  assert.equal(filterTasks(tasks, 'mert@ofis.com', 'open')[0].id, '1');
  const mixed: Task[] = [
    ...tasks,
    { ...tasks[0], id: '3', priority: 'medium' },
    { ...tasks[0], id: '4', completed: true },
  ];
  assert.deepEqual(filterTasks(mixed, 'istemci', 'open', 'high'), [mixed[0]]);
  assert.deepEqual(filterTasks(mixed, '', 'completed', 'high'), [mixed[3]]);
  assert.deepEqual(filterTasks(mixed, 'mert', 'all', 'low'), []);
  assert.deepEqual(filterTasks(mixed, '', 'all', 'medium'), [mixed[2]]);
  assert.deepEqual(filterTasks(mixed, '', 'all', 'all').map(t => t.id), ['1', '2', '3', '4']);
});

test('getSubtaskProgress counts completed subtasks', () => {
  assert.deepEqual(getSubtaskProgress([]), { done: 0, total: 0 });
  assert.deepEqual(
    getSubtaskProgress([
      { id: '1', title: 'A', completed: true },
      { id: '2', title: 'B', completed: false },
      { id: '3', title: 'C', completed: true },
    ]),
    { done: 2, total: 3 },
  );
});

test('email, password, and initials helpers validate expected inputs', () => {
  assert.equal(isValidEmailInput('ayse@example.com'), true);
  assert.equal(isValidEmailInput('bad-email'), false);
  assert.equal(getPasswordValidationError('short'), 'Şifre en az 8 karakter olmalıdır.');
  assert.equal(getPasswordValidationError('secure123'), null);
  assert.equal(getUserInitials('Ayşe Yılmaz'), 'AY');
  assert.equal(getUserInitials('Deniz'), 'DE');
});
