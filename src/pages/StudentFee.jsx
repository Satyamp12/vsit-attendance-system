import React, { useState } from 'react'
import { useApp } from '../context/AppContext'

export default function StudentFee() {
  const { currentUser, fees, feePayments, recordFeePayment } = useApp()

  const myFee = fees.find(f =>
    f.className === currentUser?.class && f.department === currentUser?.department
  )

  const myPayments = feePayments.filter(p => p.studentId === currentUser?.id)
  const totalPaid  = myPayments.filter(p => p.status === 'Paid').reduce((sum, p) => sum + (p.amountPaid || 0), 0)
  const remaining  = myFee ? Math.max(0, Number(myFee.totalAmount) - totalPaid) : 0
  const isPaid     = myFee && remaining === 0

  const isOverdue  = myFee && new Date(myFee.dueDate) < new Date() && !isPaid

  // ── Payment modal ─────────────────────────────────────────────────────────
  const [showPayModal, setShowPayModal] = useState(false)
  const [payAmount, setPayAmount]       = useState('')
  const [payStep, setPayStep]           = useState(1) // 1=amount, 2=processing, 3=success
  const [txnId, setTxnId]               = useState('')
  const [payError, setPayError]         = useState('')

  const handleInitiatePay = (e) => {
    e.preventDefault()
    setPayError('')
    if (!payAmount || isNaN(payAmount) || Number(payAmount) <= 0) {
      setPayError('Please enter a valid amount.'); return
    }
    if (Number(payAmount) > remaining) {
      setPayError(`Amount cannot exceed remaining fee ₹${remaining.toLocaleString('en-IN')}.`); return
    }
    setPayStep(2)
    // Simulate payment processing
    setTimeout(() => {
      const generatedTxn = 'VSIT' + Date.now().toString().slice(-8)
      setTxnId(generatedTxn)
      setPayStep(3)
      recordFeePayment({
        studentId:   currentUser.id,
        rollNo:      currentUser.rollNo,
        studentName: currentUser.name,
        feeId:       myFee.id,
        className:   myFee.className,
        department:  myFee.department,
        amountPaid:  Number(payAmount),
        transactionId: generatedTxn,
        status:      'Paid',
      })
    }, 2500)
  }

  const closePayModal = () => {
    setShowPayModal(false)
    setPayStep(1)
    setPayAmount('')
    setPayError('')
    setTxnId('')
  }

  if (!myFee) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Fee Payment</h2>
          <p className="text-gray-500 text-sm mt-1">Your fee information will appear here.</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm p-10 text-center">
          <div className="text-5xl mb-3">💰</div>
          <p className="text-gray-500 font-semibold">No fee structure set for your class yet.</p>
          <p className="text-gray-400 text-sm mt-1">Please contact admin or your HOD.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Fee Payment</h2>
        <p className="text-gray-500 text-sm mt-1">View your fee details and make payment.</p>
      </div>

      {/* Fee Status Card */}
      <div className={`rounded-2xl p-6 text-white bg-gradient-to-r ${
        isPaid ? 'from-green-500 to-emerald-600'
        : isOverdue ? 'from-red-500 to-rose-600'
        : 'from-indigo-600 to-purple-700'
      }`}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-white text-opacity-80 text-sm font-medium">{myFee.description || 'Fee Details'}</p>
            <h3 className="text-3xl font-black mt-1">₹{Number(myFee.totalAmount).toLocaleString('en-IN')}</h3>
            <p className="text-white text-opacity-70 text-xs mt-1">Total Fee Amount</p>
          </div>
          <div className="text-right">
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold bg-white ${
              isPaid ? 'text-green-700' : isOverdue ? 'text-red-700' : 'text-indigo-700'
            }`}>
              {isPaid ? '✅ PAID' : isOverdue ? '⚠️ OVERDUE' : '🔔 DUE'}
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          {[
            { label: 'Total',     value: `₹${Number(myFee.totalAmount).toLocaleString('en-IN')}` },
            { label: 'Paid',      value: `₹${totalPaid.toLocaleString('en-IN')}` },
            { label: 'Remaining', value: `₹${remaining.toLocaleString('en-IN')}` },
          ].map(item => (
            <div key={item.label} className="bg-white bg-opacity-15 rounded-xl p-3 text-center">
              <p className="text-white font-black text-lg">{item.value}</p>
              <p className="text-white text-opacity-70 text-xs">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Fee Info */}
      <div className="bg-white rounded-2xl shadow-sm p-5 space-y-3">
        <h3 className="font-bold text-gray-700 mb-3">📋 Fee Details</h3>
        {[
          { label: 'Class',        value: myFee.className },
          { label: 'Department',   value: myFee.department },
          { label: 'Due Date',     value: myFee.dueDate, red: isOverdue },
          { label: 'Description',  value: myFee.description || '—' },
        ].map(item => (
          <div key={item.label} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
            <span className="text-sm text-gray-500 font-medium">{item.label}</span>
            <span className={`text-sm font-semibold ${item.red ? 'text-red-600' : 'text-gray-800'}`}>{item.value}</span>
          </div>
        ))}
        {/* Account details HIDDEN from student */}
      </div>

      {/* Progress Bar */}
      <div className="bg-white rounded-2xl shadow-sm p-5">
        <div className="flex justify-between text-sm mb-2">
          <span className="font-semibold text-gray-700">Payment Progress</span>
          <span className="font-bold text-indigo-700">{Math.round((totalPaid / Number(myFee.totalAmount)) * 100)}%</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
          <div
            className={`h-4 rounded-full transition-all duration-500 ${isPaid ? 'bg-green-500' : 'bg-indigo-500'}`}
            style={{ width: `${Math.min(100, (totalPaid / Number(myFee.totalAmount)) * 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-1.5">
          <span>₹0</span>
          <span>₹{Number(myFee.totalAmount).toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Pay Button */}
      {!isPaid && (
        <button onClick={() => { setShowPayModal(true); setPayAmount(remaining.toString()); setPayStep(1) }}
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-700 text-white py-4 rounded-2xl font-bold text-base shadow-lg hover:shadow-xl hover:scale-[1.01] transition-all">
          💳 Pay Now — ₹{remaining.toLocaleString('en-IN')} Remaining
        </button>
      )}

      {/* Payment History */}
      <div className="bg-white rounded-2xl shadow-sm p-5">
        <h3 className="font-bold text-gray-700 mb-4">🧾 Payment History</h3>
        {myPayments.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-4">No payments made yet.</p>
        ) : (
          <div className="space-y-2">
            {myPayments.map(p => (
              <div key={p.id} className="flex items-center justify-between bg-green-50 border border-green-100 rounded-xl px-4 py-3">
                <div>
                  <p className="font-semibold text-gray-800 text-sm">₹{Number(p.amountPaid).toLocaleString('en-IN')}</p>
                  <p className="text-xs text-gray-400">{p.paidOn}</p>
                  {p.transactionId && (
                    <p className="text-xs text-indigo-500 font-mono">TXN: {p.transactionId}</p>
                  )}
                </div>
                <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full font-bold">✅ Paid</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ══ PAYMENT MODAL ══ */}
      {showPayModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-7">

            {/* Step 1 — Enter Amount */}
            {payStep === 1 && (
              <>
                <div className="text-center mb-6">
                  <div className="text-4xl mb-2">💳</div>
                  <h3 className="text-xl font-bold text-gray-800">Make Payment</h3>
                  <p className="text-gray-500 text-sm mt-1">Remaining: <span className="font-bold text-indigo-700">₹{remaining.toLocaleString('en-IN')}</span></p>
                </div>

                <form onSubmit={handleInitiatePay} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Amount to Pay (₹)</label>
                    <input type="number" value={payAmount} min="1" max={remaining}
                      onChange={e => { setPayAmount(e.target.value); setPayError('') }}
                      className="w-full border-2 border-indigo-200 rounded-xl px-4 py-3 text-lg font-bold text-center focus:outline-none focus:border-indigo-500"
                      placeholder="Enter amount" />
                    <div className="flex gap-2 mt-2">
                      {[25, 50, 100].map(pct => (
                        <button key={pct} type="button"
                          onClick={() => setPayAmount(Math.ceil(remaining * pct / 100).toString())}
                          className="flex-1 text-xs bg-indigo-50 text-indigo-700 py-1.5 rounded-lg hover:bg-indigo-100 font-semibold">
                          {pct}%
                        </button>
                      ))}
                      <button type="button" onClick={() => setPayAmount(remaining.toString())}
                        className="flex-1 text-xs bg-indigo-600 text-white py-1.5 rounded-lg font-semibold">
                        Full
                      </button>
                    </div>
                  </div>

                  {payError && <p className="text-red-500 text-sm bg-red-50 border border-red-200 rounded-xl px-3 py-2">⚠️ {payError}</p>}

                  <div className="bg-indigo-50 rounded-xl p-3 text-xs text-indigo-700">
                    <p className="font-semibold mb-1">📌 Payment Info</p>
                    <p>• {myFee.bankName || 'Bank Transfer'}</p>
                    <p>• Secure simulated payment gateway</p>
                    <p>• Transaction receipt will be generated</p>
                  </div>

                  <div className="flex gap-3">
                    <button type="button" onClick={closePayModal}
                      className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm">Cancel</button>
                    <button type="submit"
                      className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-700 text-white py-3 rounded-xl font-semibold text-sm">
                      Proceed →
                    </button>
                  </div>
                </form>
              </>
            )}

            {/* Step 2 — Processing */}
            {payStep === 2 && (
              <div className="text-center py-8">
                <div className="text-5xl mb-4 animate-bounce">⏳</div>
                <h3 className="text-xl font-bold text-gray-800">Processing Payment...</h3>
                <p className="text-gray-500 text-sm mt-2">Please wait, do not close this window.</p>
                <div className="mt-6 flex justify-center gap-1.5">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="w-3 h-3 bg-indigo-500 rounded-full animate-bounce"
                      style={{ animationDelay: `${i * 150}ms` }} />
                  ))}
                </div>
              </div>
            )}

            {/* Step 3 — Success */}
            {payStep === 3 && (
              <div className="text-center">
                <div className="text-6xl mb-4">✅</div>
                <h3 className="text-2xl font-black text-green-600">Payment Successful!</h3>
                <p className="text-gray-500 text-sm mt-2">Your payment has been recorded.</p>

                <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mt-5 space-y-2 text-left">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Amount Paid</span>
                    <span className="font-bold text-green-700">₹{Number(payAmount).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Transaction ID</span>
                    <span className="font-mono font-bold text-indigo-700 text-xs">{txnId}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Date</span>
                    <span className="font-semibold text-gray-800">{new Date().toLocaleDateString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Remaining</span>
                    <span className={`font-bold ${(remaining - Number(payAmount)) <= 0 ? 'text-green-700' : 'text-orange-600'}`}>
                      ₹{Math.max(0, remaining - Number(payAmount)).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <button onClick={closePayModal}
                  className="mt-5 w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl font-bold text-sm transition-colors">
                  🎉 Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
