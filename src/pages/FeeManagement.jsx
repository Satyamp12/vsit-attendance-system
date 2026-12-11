import React, { useState } from 'react'
import { useApp, DEPARTMENTS } from '../context/AppContext'

const emptyFee = {
  className: '', department: '', totalAmount: '', dueDate: '',
  accountNo: '', ifscCode: '', bankName: '', upiId: '', description: ''
}

export default function FeeManagement() {
  const { fees, addFee, updateFee, deleteFee, classes, feePayments, updateFeePayment, students } = useApp()

  const [showForm, setShowForm]     = useState(false)
  const [editId, setEditId]         = useState(null)
  const [form, setForm]             = useState(emptyFee)
  const [formError, setFormError]   = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [viewPayments, setViewPayments]   = useState(null) // fee id

  const resetForm = () => { setForm(emptyFee); setFormError(''); setEditId(null) }

  const openAdd = () => { resetForm(); setShowForm(true) }

  const openEdit = (fee) => {
    setForm({ ...fee }); setEditId(fee.id); setFormError(''); setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setFormError('')
    if (!form.className)      { setFormError('Class is required.'); return }
    if (!form.department)     { setFormError('Department is required.'); return }
    if (!form.totalAmount || isNaN(form.totalAmount) || Number(form.totalAmount) <= 0)
      { setFormError('Valid fee amount required.'); return }
    if (!form.dueDate)        { setFormError('Due date is required.'); return }
    if (!form.accountNo.trim()) { setFormError('Account number is required.'); return }
    if (!form.ifscCode.trim())  { setFormError('IFSC code is required.'); return }

    if (editId) await updateFee(editId, { ...form, totalAmount: Number(form.totalAmount) })
    else        await addFee({ ...form, totalAmount: Number(form.totalAmount) })
    setShowForm(false); resetForm()
  }

  // For each fee — get payment stats
  const getFeeStats = (fee) => {
    const classStudents = students.filter(s => s.class === fee.className && s.department === fee.department)
    const paid = feePayments.filter(p => p.feeId === fee.id && p.status === 'Verified')
    const pending = feePayments.filter(p => p.feeId === fee.id && p.status === 'Pending Verification')
    return {
      total:   classStudents.length,
      paid:    paid.length,
      pending: pending.length,
      unpaid:  classStudents.length - paid.length - pending.length,
      collected: paid.reduce((sum, p) => sum + (p.amountPaid || 0), 0),
    }
  }

  const getPaymentsForFee = (feeId) => feePayments.filter(p => p.feeId === feeId)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Fee Management</h2>
          <p className="text-gray-500 text-sm mt-1">Set class-wise fee structure. Students see amount & due date only.</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-700 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow hover:shadow-md hover:scale-[1.02] transition-all">
          ➕ Add Fee Structure
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-indigo-50 rounded-2xl p-4">
          <p className="text-2xl font-black text-indigo-700">{fees.length}</p>
          <p className="text-sm text-gray-500 mt-1">Fee Structures</p>
        </div>
        <div className="bg-green-50 rounded-2xl p-4">
          <p className="text-2xl font-black text-green-700">{feePayments.filter(p => p.status === 'Verified').length}</p>
          <p className="text-sm text-gray-500 mt-1">Payments Verified</p>
        </div>
        <div className="bg-yellow-50 rounded-2xl p-4">
          <p className="text-2xl font-black text-yellow-700">{feePayments.filter(p => p.status === 'Pending Verification').length}</p>
          <p className="text-sm text-gray-500 mt-1">Pending Verification</p>
        </div>
        <div className="bg-orange-50 rounded-2xl p-4">
          <p className="text-2xl font-black text-orange-700">
            ₹{feePayments.filter(p => p.status === 'Verified').reduce((sum, p) => sum + (p.amountPaid || 0), 0).toLocaleString('en-IN')}
          </p>
          <p className="text-sm text-gray-500 mt-1">Total Collected</p>
        </div>
      </div>

      {/* Fee List */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {fees.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-3">💰</div>
            <p className="font-semibold text-gray-500">No fee structures yet</p>
            <p className="text-sm mt-1">Click "Add Fee Structure" to create one</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
                  {['Class','Department','Total Fee','Due Date','UPI','Verified','Pending','Collected','Actions'].map(h =>
                    <th key={h} className="px-4 py-3 text-left">{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {fees.map(fee => {
                  const stats = getFeeStats(fee)
                  const isOverdue = new Date(fee.dueDate) < new Date() && stats.pending > 0
                  return (
                    <tr key={fee.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-4">
                        <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full font-semibold">{fee.className}</span>
                      </td>
                      <td className="px-4 py-4 text-xs text-gray-600 max-w-32 truncate">{fee.department}</td>
                      <td className="px-4 py-4 font-bold text-gray-800">₹{Number(fee.totalAmount).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-4">
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${isOverdue ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                          {fee.dueDate}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-xs">
                        {fee.upiId
                          ? <span className="bg-indigo-50 text-indigo-600 px-2 py-1 rounded-lg font-mono">📱 UPI</span>
                          : <span className="text-gray-400">—</span>}
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-green-700 font-bold">{stats.paid}</span>
                        <span className="text-gray-400 text-xs">/{stats.total}</span>
                        {stats.pending > 0 && <span className="ml-1 text-yellow-500 text-xs">({stats.pending} pending)</span>}
                      </td>
                      <td className="px-4 py-4">
                        <span className={`font-bold ${stats.unpaid > 0 ? 'text-orange-600' : 'text-green-600'}`}>{stats.unpaid}</span>
                      </td>
                      <td className="px-4 py-4 font-bold text-green-700 text-sm">
                        ₹{stats.collected.toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex gap-1.5 flex-wrap">
                          <button onClick={() => setViewPayments(fee.id)}
                            className="text-xs bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-2.5 py-1.5 rounded-lg font-medium">
                            👁️ Payments
                          </button>
                          <button onClick={() => openEdit(fee)}
                            className="text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 px-2.5 py-1.5 rounded-lg font-medium">
                            ✏️ Edit
                          </button>
                          <button onClick={() => setDeleteConfirm(fee.id)}
                            className="text-xs bg-red-50 text-red-600 hover:bg-red-100 px-2.5 py-1.5 rounded-lg font-medium">
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ══ ADD / EDIT FEE MODAL ══ */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-7">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-gray-800">{editId ? '✏️ Edit Fee Structure' : '➕ Add Fee Structure'}</h3>
                <p className="text-xs text-gray-400 mt-0.5">Account details are hidden from students</p>
              </div>
              <button onClick={() => { setShowForm(false); resetForm() }} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {/* Class */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Class *</label>
                  <select value={form.className} onChange={e => setForm({...form, className: e.target.value})}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 bg-white">
                    <option value="">— Select Class —</option>
                    {classes.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>

                {/* Department */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Department *</label>
                  <select value={form.department} onChange={e => setForm({...form, department: e.target.value})}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 bg-white">
                    <option value="">— Select Dept —</option>
                    {DEPARTMENTS.filter(d => d !== 'Other').map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>

                {/* Total Amount */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Total Fee Amount (₹) *</label>
                  <input type="number" min="1" value={form.totalAmount}
                    onChange={e => setForm({...form, totalAmount: e.target.value})}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
                    placeholder="e.g. 25000" />
                </div>

                {/* Due Date */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Due Date *</label>
                  <input type="date" value={form.dueDate}
                    onChange={e => setForm({...form, dueDate: e.target.value})}
                    className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Fee Description</label>
                <input type="text" value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                  className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. Semester 1 Tuition Fee 2026-27" />
              </div>

              {/* Bank Details — hidden from students */}
              <div className="border-t-2 border-dashed border-indigo-100 pt-4">
                <p className="text-xs font-bold text-indigo-600 mb-3 flex items-center gap-1.5">
                  🔒 Bank Details <span className="text-gray-400 font-normal">(hidden from students)</span>
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Account Number *</label>
                    <input type="text" value={form.accountNo}
                      onChange={e => setForm({...form, accountNo: e.target.value})}
                      className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
                      placeholder="e.g. 1234567890" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">IFSC Code *</label>
                    <input type="text" value={form.ifscCode}
                      onChange={e => setForm({...form, ifscCode: e.target.value.toUpperCase()})}
                      className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-indigo-500"
                      placeholder="e.g. SBIN0001234" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Bank Name</label>
                    <input type="text" value={form.bankName}
                      onChange={e => setForm({...form, bankName: e.target.value})}
                      className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
                      placeholder="e.g. State Bank of India" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-indigo-600 mb-1.5">📱 UPI ID <span className="text-gray-400 font-normal">(for QR code payment)</span></label>
                    <input type="text" value={form.upiId}
                      onChange={e => setForm({...form, upiId: e.target.value})}
                      className="w-full border-2 border-indigo-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 font-mono"
                      placeholder="e.g. vsit@sbi or 9876543210@upi" />
                    <p className="text-xs text-gray-400 mt-1">Student will see QR code — UPI ID itself will be hidden</p>
                  </div>
                </div>
              </div>

              {formError && <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">⚠️ {formError}</div>}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowForm(false); resetForm() }}
                  className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-700 text-white py-3 rounded-xl font-semibold text-sm hover:shadow-md transition-all">
                  {editId ? '💾 Save Changes' : '✅ Create Fee Structure'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══ VIEW PAYMENTS MODAL ══ */}
      {viewPayments && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-7">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-800">💳 Payment Records</h3>
              <button onClick={() => setViewPayments(null)} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
            </div>
            {(() => {
              const fee = fees.find(f => f.id === viewPayments)
              const payments = getPaymentsForFee(viewPayments)
              return (
                <>
                  <div className="bg-indigo-50 rounded-2xl p-4 mb-4 text-sm">
                    <p className="font-bold text-indigo-800">{fee?.className} — {fee?.department}</p>
                    <p className="text-indigo-600 mt-1">Total Fee: <span className="font-bold">₹{Number(fee?.totalAmount).toLocaleString('en-IN')}</span></p>
                  </div>
                  {payments.length === 0
                    ? <p className="text-center text-gray-400 py-8">No payments yet.</p>
                    : <div className="space-y-3">
                        {payments.map(p => (
                          <div key={p.id} className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-3">
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-semibold text-gray-800 text-sm">{p.studentName}</p>
                                <p className="text-xs text-gray-400">{p.rollNo} • {p.paidOn}</p>
                                {p.utrNumber && <p className="text-xs text-green-600 font-mono font-semibold mt-0.5">UTR: {p.utrNumber}</p>}
                                {p.utrDate && <p className="text-xs text-gray-400">Payment Date: {p.utrDate}</p>}
                              </div>
                              <div className="text-right">
                                <p className="font-black text-gray-800">₹{Number(p.amountPaid).toLocaleString('en-IN')}</p>
                                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                                  p.status === 'Verified'             ? 'bg-green-100 text-green-700'
                                  : p.status === 'Pending Verification' ? 'bg-yellow-100 text-yellow-700'
                                  : p.status === 'Rejected'           ? 'bg-red-100 text-red-600'
                                  : 'bg-blue-100 text-blue-700'
                                }`}>{p.status}</span>
                              </div>
                            </div>
                            {p.status === 'Pending Verification' && (
                              <div className="mt-2 flex gap-2">
                                <button onClick={() => updateFeePayment(p.id, { status: 'Verified' })}
                                  className="flex-1 bg-green-500 text-white text-xs py-2 rounded-lg font-semibold hover:bg-green-600 transition-colors">
                                  ✅ Verify
                                </button>
                                <button onClick={() => updateFeePayment(p.id, { status: 'Rejected' })}
                                  className="flex-1 bg-red-50 text-red-600 text-xs py-2 rounded-lg font-semibold hover:bg-red-100 transition-colors">
                                  ❌ Reject
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                  }
                </>
              )
            })()}
            <button onClick={() => setViewPayments(null)} className="mt-5 w-full border border-gray-200 text-gray-600 py-2.5 rounded-xl font-medium hover:bg-gray-50 text-sm">Close</button>
          </div>
        </div>
      )}

      {/* ══ DELETE CONFIRM ══ */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-7 text-center">
            <div className="text-5xl mb-4">⚠️</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Delete Fee Structure?</h3>
            <p className="text-sm text-gray-500 mb-6">All related payment records will remain. This cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm">Cancel</button>
              <button onClick={async () => { await deleteFee(deleteConfirm); setDeleteConfirm(null) }}
                className="flex-1 bg-red-500 text-white py-3 rounded-xl font-semibold text-sm hover:bg-red-600">🗑️ Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
