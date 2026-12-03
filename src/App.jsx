import { useEffect, useMemo, useState } from 'react'
import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom'
import './App.css'

const STORAGE_KEYS = {
  incomes: 'budget-tracker-incomes',
  expenses: 'budget-tracker-expenses',
  budget: 'budget-tracker-monthly-budget',
  users: 'budget-tracker-users',
  session: 'budget-tracker-session',
}

const expenseCategories = [
  'Food',
  'Housing',
  'Transport',
  'Utilities',
  'Health',
  'Shopping',
  'Other',
]

const sampleIncomes = [
  {
    id: 'income-1',
    title: 'Monthly salary',
    amount: 4200,
    date: '2026-11-01',
    description: 'November salary',
  },
  {
    id: 'income-2',
    title: 'Freelance project',
    amount: 650,
    date: '2026-11-12',
    description: 'Website design project',
  },
]

const sampleExpenses = [
  {
    id: 'expense-1',
    title: 'Apartment rent',
    amount: 1450,
    category: 'Housing',
    date: '2026-11-02',
    description: 'Monthly rent',
  },
  {
    id: 'expense-2',
    title: 'Groceries',
    amount: 128,
    category: 'Food',
    date: '2026-11-10',
    description: 'Weekly grocery shop',
  },
  {
    id: 'expense-3',
    title: 'Train pass',
    amount: 72,
    category: 'Transport',
    date: '2026-11-14',
    description: 'Monthly commute pass',
  },
]

function readStorage(key, fallback) {
  const savedValue = localStorage.getItem(key)
  if (savedValue === null) {
    return fallback
  }

  const trimmedValue = savedValue.trim()
  const isJsonValue = trimmedValue.startsWith('{')
    || trimmedValue.startsWith('[')
    || trimmedValue.startsWith('"')
    || /^(true|false|null)$/.test(trimmedValue)
    || /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(trimmedValue)

  return isJsonValue ? JSON.parse(savedValue) : savedValue
}

function readCurrentUser() {
  const session = readStorage(STORAGE_KEYS.session, null)
  if (!session || typeof session !== 'object' || Array.isArray(session)) {
    return null
  }

  const email = typeof session.email === 'string' ? session.email.trim() : ''
  const users = readStorage(STORAGE_KEYS.users, [])
  const registeredUser = Array.isArray(users)
    ? users.find((user) => typeof user.email === 'string' && user.email.toLowerCase() === email.toLowerCase())
    : null
  const name = [session.name, session.username, registeredUser?.name]
    .find((value) => typeof value === 'string' && value.trim())

  if (!name) {
    return null
  }

  return { name: name.trim(), email: email || registeredUser?.email || '' }
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)
}

function Sidebar() {
  const links = [
    { to: '/income', label: 'Income', icon: '+' },
    { to: '/expense', label: 'Expense', icon: '−' },
    { to: '/budget', label: 'Budget', icon: '◷' },
    { to: '/transactions', label: 'Transaction History', icon: '≡' },
  ]

  return (
    <aside className="sidebar">
      <NavLink className="sidebar-brand" to="/dashboard">
        <span className="brand-mark brand-mark-small" aria-hidden="true">B</span>
        <span>Budget Tracker</span>
      </NavLink>
      <p className="sidebar-label">WORKSPACE</p>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {links.map((link) => (
          <NavLink
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            key={link.to}
            to={link.to}
          >
            <span className="nav-icon" aria-hidden="true">{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

function AppLayout({ currentUser, onLogout }) {
  const userName = typeof currentUser?.name === 'string' && currentUser.name.trim()
    ? currentUser.name.trim()
    : typeof currentUser?.username === 'string' && currentUser.username.trim()
      ? currentUser.username.trim()
      : 'there'

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-column">
        <header className="topbar">
          <div className="header-user">
            <p>Good to see you, <strong>{userName}</strong></p>
            <span className="user-avatar" aria-hidden="true">
              {userName.charAt(0).toUpperCase()}
            </span>
            <button className="button button-quiet logout-button" onClick={onLogout} type="button">
              Logout
            </button>
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {description && <p className="page-description">{description}</p>}
      </div>
      {action}
    </div>
  )
}

function SummaryCard({ label, value, note, tone }) {
  return (
    <article className={`summary-card ${tone || ''}`}>
      <p>{label}</p>
      <strong>{formatCurrency(value)}</strong>
      <span>{note}</span>
    </article>
  )
}

function Dashboard({ incomes, expenses, monthlyBudget }) {
  const incomeTotal = incomes.reduce((total, item) => total + Number(item.amount), 0)
  const expenseTotal = expenses.reduce((total, item) => total + Number(item.amount), 0)

  return (
    <>
      <PageHeading
        eyebrow="OVERVIEW"
        title="Dashboard"
        description="A clear picture of where your money stands."
      />
      <section className="summary-grid" aria-label="Budget summary">
        <SummaryCard label="Total Income" value={incomeTotal} note="All recorded income" tone="income-tone" />
        <SummaryCard label="Total Expenses" value={expenseTotal} note="All recorded expenses" tone="expense-tone" />
        <SummaryCard label="Remaining Balance" value={incomeTotal - expenseTotal} note="Income minus expenses" tone="balance-tone" />
        <SummaryCard label="Monthly Budget" value={Number(monthlyBudget)} note="Your current monthly limit" tone="budget-tone" />
      </section>
      <section className="panel welcome-panel">
        <div className="welcome-icon" aria-hidden="true">✦</div>
        <div>
          <h2>Make room for what matters</h2>
          <p>Keep your income and spending up to date to make your budget work for you.</p>
        </div>
      </section>
    </>
  )
}

function RecordForm({ kind, initialRecord, onSave, onCancel }) {
  const isExpense = kind === 'expense'
  const [form, setForm] = useState(() => ({
    title: initialRecord?.title || '',
    amount: initialRecord?.amount ?? '',
    category: initialRecord?.category || expenseCategories[0],
    date: initialRecord?.date || new Date().toISOString().slice(0, 10),
    description: initialRecord?.description || '',
  }))

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  function handleSubmit(event) {
    event.preventDefault()
    onSave({
      ...initialRecord,
      ...form,
      amount: Number(form.amount),
    })
  }

  return (
    <form className="panel record-form" onSubmit={handleSubmit}>
      <div className="form-heading">
        <h2>{initialRecord ? `Edit ${kind}` : `Add ${kind}`}</h2>
        <p>Enter the details below.</p>
      </div>
      <div className="record-fields">
        <label>
          {isExpense ? 'Expense title' : 'Income title'}
          <input name="title" value={form.title} onChange={updateField} placeholder="e.g. Monthly salary" required />
        </label>
        <label>
          Amount
          <input
            name="amount"
            type="number"
            min="0.01"
            step="0.01"
            value={form.amount}
            onChange={updateField}
            placeholder="0.00"
            required
          />
        </label>
        {isExpense && (
          <label>
            Category
            <select name="category" value={form.category} onChange={updateField}>
              {expenseCategories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
        )}
        <label>
          Date
          <input name="date" type="date" value={form.date} onChange={updateField} required />
        </label>
        <label className="field-full">
          Description
          <textarea
            name="description"
            rows="2"
            value={form.description}
            onChange={updateField}
            placeholder="Add a note (optional)"
          />
        </label>
      </div>
      <div className="form-actions">
        <button className="button button-primary" type="submit">
          {initialRecord ? 'Save changes' : `Add ${kind}`}
        </button>
        <button className="button button-quiet" onClick={onCancel} type="button">Cancel</button>
      </div>
    </form>
  )
}

function RecordsTable({ records, kind, onEdit, onDelete }) {
  const isExpense = kind === 'expense'
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>{isExpense ? 'Expense title' : 'Income title'}</th>
            {isExpense && <th>Category</th>}
            <th>Date</th>
            <th>Description</th>
            <th className="numeric-cell">Amount</th>
            <th><span className="visually-hidden">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr key={record.id}>
              <td className="record-title">{record.title}</td>
              {isExpense && <td><span className="category-chip">{record.category}</span></td>}
              <td>{record.date}</td>
              <td className="description-cell">{record.description || '—'}</td>
              <td className="numeric-cell amount-cell">{formatCurrency(Number(record.amount))}</td>
              <td className="row-actions">
                <button className="text-button" onClick={() => onEdit(record)} type="button">Edit</button>
                <button className="text-button text-danger" onClick={() => onDelete(record.id)} type="button">Delete</button>
              </td>
            </tr>
          ))}
          {records.length === 0 && (
            <tr><td className="empty-cell" colSpan={isExpense ? 6 : 5}>No records yet. Add one to get started.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

function RecordsPage({ kind, records, onChange }) {
  const isExpense = kind === 'expense'
  const [showForm, setShowForm] = useState(false)
  const [editingRecord, setEditingRecord] = useState(null)
  const title = isExpense ? 'Expenses' : 'Income'

  function closeForm() {
    setShowForm(false)
    setEditingRecord(null)
  }

  function saveRecord(record) {
    const savedRecord = { ...record, id: record.id || `${kind}-${Date.now()}` }
    onChange((currentRecords) => (
      record.id
        ? currentRecords.map((item) => item.id === record.id ? savedRecord : item)
        : [savedRecord, ...currentRecords]
    ))
    closeForm()
  }

  function deleteRecord(id) {
    onChange((currentRecords) => currentRecords.filter((record) => record.id !== id))
  }

  return (
    <>
      <PageHeading
        eyebrow="YOUR MONEY"
        title={title}
        description={`Add, review and manage your ${kind} records.`}
        action={
          <button
            className="button button-primary"
            onClick={() => { setEditingRecord(null); setShowForm(true) }}
            type="button"
          >
            <span aria-hidden="true">+</span> Add {kind}
          </button>
        }
      />
      {showForm && (
        <RecordForm
          key={editingRecord?.id || 'new'}
          kind={kind}
          initialRecord={editingRecord}
          onSave={saveRecord}
          onCancel={closeForm}
        />
      )}
      <section className="panel table-panel">
        <div className="panel-heading">
          <div>
            <h2>{isExpense ? 'Expense records' : 'Income records'}</h2>
            <p>{records.length} {records.length === 1 ? 'record' : 'records'}</p>
          </div>
        </div>
        <RecordsTable
          records={records}
          kind={kind}
          onEdit={(record) => { setEditingRecord(record); setShowForm(true) }}
          onDelete={deleteRecord}
        />
      </section>
    </>
  )
}

function BudgetPage({ monthlyBudget, onSave, expenses }) {
  const [amount, setAmount] = useState(String(monthlyBudget || ''))
  const [saved, setSaved] = useState(false)
  const currentMonth = new Date().toISOString().slice(0, 7)
  const spent = expenses
    .filter((item) => item.date.startsWith(currentMonth))
    .reduce((total, item) => total + Number(item.amount), 0)
  const remaining = Number(monthlyBudget) - spent

  function handleSubmit(event) {
    event.preventDefault()
    onSave(Number(amount))
    setSaved(true)
  }

  return (
    <>
      <PageHeading
        eyebrow="PLAN AHEAD"
        title="Monthly budget"
        description="Set a spending limit and keep an eye on how much is left."
      />
      <section className="budget-grid">
        <SummaryCard label="Budget amount" value={Number(monthlyBudget)} note="Your monthly spending limit" tone="budget-tone" />
        <SummaryCard label="Spent this month" value={spent} note="Expenses dated this month" tone="expense-tone" />
        <SummaryCard label="Remaining budget" value={remaining} note="Budget amount minus spending" tone="balance-tone" />
      </section>
      <form className="panel budget-form" onSubmit={handleSubmit}>
        <div className="form-heading">
          <h2>Set monthly budget</h2>
          <p>Choose the total amount you plan to spend this month.</p>
        </div>
        <label className="budget-input">
          Monthly budget amount
          <div className="currency-input">
            <span aria-hidden="true">₹</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(event) => { setAmount(event.target.value); setSaved(false) }}
              placeholder="0.00"
              required
            />
          </div>
        </label>
        <div className="form-actions">
          <button className="button button-primary" type="submit">Save budget</button>
          {saved && <span className="success-message" role="status">Budget updated.</span>}
        </div>
      </form>
    </>
  )
}

function TransactionsPage({ incomes, expenses }) {
  const [search, setSearch] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const transactions = useMemo(() => [
    ...incomes.map((item) => ({ ...item, category: 'Income', kind: 'income' })),
    ...expenses.map((item) => ({ ...item, kind: 'expense' })),
  ].sort((a, b) => b.date.localeCompare(a.date)), [incomes, expenses])
  const categories = [...new Set(transactions.map((item) => item.category))]
  const filteredTransactions = transactions.filter((item) => {
    const query = search.trim().toLowerCase()
    const matchesSearch = !query
      || item.title.toLowerCase().includes(query)
      || (item.description || '').toLowerCase().includes(query)
      || item.category.toLowerCase().includes(query)
    const matchesDate = !dateFilter || item.date === dateFilter
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter
    return matchesSearch && matchesDate && matchesCategory
  })

  return (
    <>
      <PageHeading
        eyebrow="ACTIVITY"
        title="Transaction history"
        description="Search and filter all your income and expenses."
      />
      <section className="panel table-panel">
        <div className="filter-bar">
          <label className="search-field">
            Search
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title, note or category"
            />
          </label>
          <label>
            Date
            <input type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} />
          </label>
          <label>
            Category
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
              <option value="all">All categories</option>
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Transaction</th>
                <th>Category</th>
                <th>Type</th>
                <th className="numeric-cell">Amount</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((transaction) => (
                <tr key={`${transaction.kind}-${transaction.id}`}>
                  <td>{transaction.date}</td>
                  <td className="record-title">{transaction.title}</td>
                  <td><span className="category-chip">{transaction.category}</span></td>
                  <td>
                    <span className={`type-label ${transaction.kind}`}>
                      {transaction.kind === 'income' ? 'Income' : 'Expense'}
                    </span>
                  </td>
                  <td className={`numeric-cell amount-cell ${transaction.kind === 'income' ? 'positive-amount' : ''}`}>
                    {transaction.kind === 'income' ? '+' : '−'}{formatCurrency(Number(transaction.amount))}
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr><td className="empty-cell" colSpan="5">No transactions match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}

function AuthBrand() {
  return (
    <div className="auth-brand">
      <span className="brand-mark" aria-hidden="true">B</span>
      <p className="eyebrow">BUDGET TRACKER</p>
    </div>
  )
}

function LoginPage({ onLogin }) {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const validLogin = onLogin(email.trim().toLowerCase(), password)
    if (!validLogin) {
      setError('Invalid email or password. Please try again.')
      return
    }
    navigate('/dashboard', { replace: true })
  }

  return (
    <main className="auth-page">
      <section className="panel auth-card">
        <AuthBrand />
        <div className="auth-heading">
          <h1>Welcome back</h1>
          <p>Log in to continue to your budget.</p>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(event) => { setEmail(event.target.value); setError('') }}
              placeholder="you@example.com"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => { setPassword(event.target.value); setError('') }}
              placeholder="Enter your password"
              required
            />
          </label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="button button-primary auth-submit" type="submit">Login</button>
        </form>
        <p className="auth-switch">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </section>
    </main>
  )
}

function RegisterPage({ onRegister }) {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const normalizedEmail = email.trim().toLowerCase()
    if (!name.trim() || !normalizedEmail || !password || !confirmPassword) {
      setError('Please complete all fields.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (!onRegister({ name: name.trim(), email: normalizedEmail, password })) {
      setError('An account with this email already exists.')
      return
    }
    navigate('/login', { replace: true })
  }

  return (
    <main className="auth-page">
      <section className="panel auth-card">
        <AuthBrand />
        <div className="auth-heading">
          <h1>Create your account</h1>
          <p>Register to start tracking your budget.</p>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Name
            <input
              type="text"
              name="name"
              autoComplete="name"
              value={name}
              onChange={(event) => { setName(event.target.value); setError('') }}
              placeholder="Your name"
              required
            />
          </label>
          <label>
            Email
            <input
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(event) => { setEmail(event.target.value); setError('') }}
              placeholder="you@example.com"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => { setPassword(event.target.value); setError('') }}
              placeholder="Create a password"
              required
            />
          </label>
          <label>
            Confirm Password
            <input
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => { setConfirmPassword(event.target.value); setError('') }}
              placeholder="Enter your password again"
              required
            />
          </label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="button button-primary auth-submit" type="submit">Register</button>
        </form>
        <p className="auth-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </section>
    </main>
  )
}

function ProtectedRoute({ currentUser }) {
  return currentUser ? <Outlet /> : <Navigate to="/login" replace />
}

function App() {
  const [incomes, setIncomes] = useState(() => readStorage(STORAGE_KEYS.incomes, sampleIncomes))
  const [expenses, setExpenses] = useState(() => readStorage(STORAGE_KEYS.expenses, sampleExpenses))
  const [monthlyBudget, setMonthlyBudget] = useState(() => readStorage(STORAGE_KEYS.budget, 2500))
  const [registeredUsers, setRegisteredUsers] = useState(() => readStorage(STORAGE_KEYS.users, []))
  const [currentUser, setCurrentUser] = useState(readCurrentUser)

  useEffect(() => localStorage.setItem(STORAGE_KEYS.incomes, JSON.stringify(incomes)), [incomes])
  useEffect(() => localStorage.setItem(STORAGE_KEYS.expenses, JSON.stringify(expenses)), [expenses])
  useEffect(() => localStorage.setItem(STORAGE_KEYS.budget, JSON.stringify(monthlyBudget)), [monthlyBudget])

  function registerUser(user) {
    const users = readStorage(STORAGE_KEYS.users, registeredUsers)
    if (users.some((registeredUser) => registeredUser.email.toLowerCase() === user.email)) {
      return false
    }
    const updatedUsers = [...users, user]
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(updatedUsers))
    setRegisteredUsers(updatedUsers)
    return true
  }

  function loginUser(email, password) {
    const user = registeredUsers.find(
      (registeredUser) => registeredUser.email.toLowerCase() === email
        && registeredUser.password === password,
    )
    if (!user) {
      return false
    }
    const session = { name: user.name, email: user.email }
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session))
    setCurrentUser(session)
    return true
  }

  function logoutUser() {
    localStorage.removeItem(STORAGE_KEYS.session)
    setCurrentUser(null)
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to={currentUser ? '/dashboard' : '/login'} replace />} />
        <Route
          path="/login"
          element={currentUser ? <Navigate to="/dashboard" replace /> : <LoginPage onLogin={loginUser} />}
        />
        <Route
          path="/register"
          element={currentUser ? <Navigate to="/dashboard" replace /> : <RegisterPage onRegister={registerUser} />}
        />
        <Route element={<ProtectedRoute currentUser={currentUser} />}>
          <Route element={<AppLayout currentUser={currentUser} onLogout={logoutUser} />}>
            <Route
              path="/dashboard"
              element={<Dashboard incomes={incomes} expenses={expenses} monthlyBudget={monthlyBudget} />}
            />
            <Route path="/income" element={<RecordsPage kind="income" records={incomes} onChange={setIncomes} />} />
            <Route path="/expense" element={<RecordsPage kind="expense" records={expenses} onChange={setExpenses} />} />
            <Route
              path="/budget"
              element={<BudgetPage monthlyBudget={monthlyBudget} onSave={setMonthlyBudget} expenses={expenses} />}
            />
            <Route path="/transactions" element={<TransactionsPage incomes={incomes} expenses={expenses} />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to={currentUser ? '/dashboard' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
