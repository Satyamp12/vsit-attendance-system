import React, { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import jsPDF from 'jspdf'

// ── Number to Words (Indian) ──────────────────────────────────────────────────
function numberToWords(num) {
  const ones = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine',
    'Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen']
  const tens = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety']
  if (num === 0) return 'Zero'
  const convert = (n) => {
    if (n < 20)   return ones[n]
    if (n < 100)  return tens[Math.floor(n/10)] + (n%10 ? ' ' + ones[n%10] : '')
    if (n < 1000) return ones[Math.floor(n/100)] + ' Hundred' + (n%100 ? ' ' + convert(n%100) : '')
    if (n < 100000) return convert(Math.floor(n/1000)) + ' Thousand' + (n%1000 ? ' ' + convert(n%1000) : '')
    if (n < 10000000) return convert(Math.floor(n/100000)) + ' Lakh' + (n%100000 ? ' ' + convert(n%100000) : '')
    return convert(Math.floor(n/10000000)) + ' Crore' + (n%10000000 ? ' ' + convert(n%10000000) : '')
  }
  return convert(Math.floor(num)) + ' Rupees Only'
}

// ── Generate unique receipt number ───────────────────────────────────────────
function genReceiptNo(paymentId) {
  const id = paymentId?.slice(-6)?.toUpperCase() || Math.random().toString(36).slice(-6).toUpperCase()
  return `VSIT/FEE/${new Date().getFullYear()}/${id}`
}

// ── Generate PDF Receipt ──────────────────────────────────────────────────────
function generateReceiptPDF(payment, student, fee) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const W = 210, margin = 15
  let y = margin

  // ── Border ──
  doc.setDrawColor(63, 70, 229)
  doc.setLineWidth(0.8)
  doc.rect(10, 10, W - 20, 277)
  doc.setLineWidth(0.3)
  doc.rect(12, 12, W - 24, 273)

  // ── Header background ──
  doc.setFillColor(63, 70, 229)
  doc.rect(10, 10, W - 20, 32, 'F')

  // ── College Name ──
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text('VIRENDRA SWAROOP INSTITUTE OF TECHNOLOGY', W/2, y + 8, { align: 'center' })

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text('Affiliated to Dr. A.P.J. Abdul Kalam Technical University, Lucknow', W/2, y + 15, { align: 'center' })
  doc.text('Kanpur, Uttar Pradesh — 208024  |  vsit.edu.in', W/2, y + 21, { align: 'center' })

  // ── Receipt Title ──
  doc.setFillColor(240, 240, 255)
  doc.rect(10, 42, W - 20, 10, 'F')
  doc.setTextColor(63, 70, 229)
  doc.setFontSize(13)
  doc.setFont('helvetica', 'bold')
  doc.text('FEE PAYMENT RECEIPT', W/2, 49, { align: 'center' })

  y = 58

  // ── Receipt No & Date row ──
  doc.setTextColor(40, 40, 40)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.text(`Receipt No: ${genReceiptNo(payment.id)}`, margin, y)
  doc.text(`Date: ${payment.utrDate || payment.paidOn}`, W - margin, y, { align: 'right' })

  doc.setDrawColor(200, 200, 220)
  doc.setLineWidth(0.3)
  doc.line(margin, y + 3, W - margin, y + 3)
  y += 10

  // ── Section: Student Details ──
  const drawSection = (title, fields, startY) => {
    doc.setFillColor(243, 244, 255)
    doc.rect(margin, startY, W - 2*margin, 7, 'F')
    doc.setTextColor(63, 70, 229)
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.text(title, margin + 2, startY + 5)
    let cy = startY + 11
    fields.forEach(([label, value], i) => {
      const col = i % 2
      const x = col === 0 ? margin + 2 : W/2 + 5
      doc.setTextColor(100, 100, 120)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.text(label + ':', x, cy)
      doc.setTextColor(30, 30, 30)
      doc.setFont('helvetica', 'bold')
      doc.text(String(value || '—'), x + 32, cy)
      if (col === 1) cy += 7
    })
    return cy + 4
  }

  y = drawSection('STUDENT INFORMATION', [
    ['Student Name',  student?.name || payment.studentName],
    ['Roll Number',   student?.rollNo || payment.rollNo],
    ['Father\'s Name', student?.parentName || '—'],
    ['Class',         payment.className],
    ['Department',    payment.department],
    ['Session',       `${new Date().getFullYear()}-${new Date().getFullYear()+1}`],
  ], y)

  y = drawSection('FEE DETAILS', [
    ['Fee Type',    fee?.description || 'Tuition Fee'],
    ['Fee Period',  `Academic Year ${new Date().getFullYear()}-${new Date().getFullYear()+1}`],
    ['Total Fee',   `Rs. ${Number(fee?.totalAmount || 0).toLocaleString('en-IN')}`],
    ['Due Date',    fee?.dueDate || '—'],
    ['Previously Paid', 'Rs. 0'],
    ['This Payment', `Rs. ${Number(payment.amountPaid).toLocaleString('en-IN')}`],
  ], y)

  // ── Fee Breakup Table ──
  doc.setFillColor(243, 244, 255)
  doc.rect(margin, y, W - 2*margin, 7, 'F')
  doc.setTextColor(63, 70, 229)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.text('FEE BREAKUP', margin + 2, y + 5)
  y += 10

  const breakupItems = [
    ['Tuition Fee',    Math.round(Number(payment.amountPaid) * 0.70)],
    ['Exam Fee',       Math.round(Number(payment.amountPaid) * 0.10)],
    ['Library Fee',    Math.round(Number(payment.amountPaid) * 0.07)],
    ['Lab Fee',        Math.round(Number(payment.amountPaid) * 0.07)],
    ['Development Fee',Math.round(Number(payment.amountPaid) * 0.06)],
  ]

  // Table header
  doc.setFillColor(63, 70, 229)
  doc.rect(margin, y, W - 2*margin, 7, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  doc.text('Sr.', margin + 3, y + 5)
  doc.text('Fee Component', margin + 15, y + 5)
  doc.text('Amount (Rs.)', W - margin - 2, y + 5, { align: 'right' })
  y += 7

  breakupItems.forEach((item, idx) => {
    doc.setFillColor(idx % 2 === 0 ? 250 : 243, idx % 2 === 0 ? 250 : 244, idx % 2 === 0 ? 250 : 255)
    doc.rect(margin, y, W - 2*margin, 7, 'F')
    doc.setTextColor(40, 40, 40)
    doc.setFont('helvetica', 'normal')
    doc.text(String(idx + 1), margin + 3, y + 5)
    doc.text(item[0], margin + 15, y + 5)
    doc.text(item[1].toLocaleString('en-IN'), W - margin - 2, y + 5, { align: 'right' })
    y += 7
  })

  // Total row
  doc.setFillColor(63, 70, 229)
  doc.rect(margin, y, W - 2*margin, 8, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.text('TOTAL AMOUNT PAID', margin + 15, y + 5.5)
  doc.text(`Rs. ${Number(payment.amountPaid).toLocaleString('en-IN')}`, W - margin - 2, y + 5.5, { align: 'right' })
  y += 12

  // Amount in words
  doc.setTextColor(40, 40, 40)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  doc.text('Amount in Words:', margin, y)
  doc.setFont('helvetica', 'normal')
  doc.text(numberToWords(Number(payment.amountPaid)), margin + 35, y)
  y += 8

  // ── Payment Info ──
  doc.setFillColor(243, 244, 255)
  doc.rect(margin, y, W - 2*margin, 7, 'F')
  doc.setTextColor(63, 70, 229)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.text('PAYMENT INFORMATION', margin + 2, y + 5)
  y += 10

  const payInfo = [
    ['Payment Mode',   'UPI / Online Transfer'],
    ['UTR / Ref No.',  payment.utrNumber || '—'],
    ['Payment Date',   payment.utrDate || payment.paidOn],
    ['Status',         payment.status],
  ]
  payInfo.forEach(([label, value], i) => {
    const col = i % 2
    const x = col === 0 ? margin + 2 : W/2 + 5
    doc.setTextColor(100, 100, 120)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.text(label + ':', x, y)
    doc.setTextColor(30, 30, 30)
    doc.setFont('helvetica', 'bold')
    doc.text(String(value || '—'), x + 32, y)
    if (col === 1) y += 7
  })
  y += 8

  // ── Status Stamp ──
  if (payment.status === 'Verified') {
    doc.setDrawColor(34, 197, 94)
    doc.setLineWidth(1.5)
    doc.setTextColor(34, 197, 94)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(18)
    doc.text('✓ VERIFIED', W - margin - 10, y - 10, { align: 'right' })
  }

  // ── Signature Section ──
  y += 5
  doc.setDrawColor(200, 200, 220)
  doc.line(margin, y, W - margin, y)
  y += 10

  doc.setTextColor(40, 40, 40)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.text('Student Signature', margin + 15, y + 15, { align: 'center' })
  doc.text('Cashier / Accounts Officer', W/2, y + 15, { align: 'center' })
  doc.text('Principal / Authorized Signatory', W - margin - 15, y + 15, { align: 'right' })

  doc.line(margin + 2, y + 12, margin + 30, y + 12)
  doc.line(W/2 - 20, y + 12, W/2 + 20, y + 12)
  doc.line(W - margin - 32, y + 12, W - margin - 2, y + 12)

  y += 25

  // ── Footer ──
  doc.setFillColor(63, 70, 229)
  doc.rect(10, 275, W - 20, 12, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(7.5)
  doc.setFont('helvetica', 'normal')
  doc.text('This is a computer-generated receipt. No physical signature required if digitally verified.', W/2, 282, { align: 'center' })

  // Save
  const filename = `VSIT_Fee_Receipt_${payment.rollNo}_${payment.utrDate || payment.paidOn}.pdf`
  doc.save(filename)
}

// ── UPI QR URL ────────────────────────────────────────────────────────────────
function getUpiQrUrl(upiId, name, amount) {
  const upiString = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(name)}&am=${amount}&cu=INR&tn=${encodeURIComponent('VSIT Fee Payment')}`
  return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(upiString)}`
}

export default function StudentFee() {
  const { currentUser, fees, feePayments, recordFeePayment, updateFeePayment } = useApp()

  const myFee = fees.find(f =>
    f.className === currentUser?.class && f.department === currentUser?.department
  )

  const myPayments    = feePayments.filter(p => p.studentId === currentUser?.id)
  const totalPaid     = myPayments.filter(p => p.status === 'Verified').reduce((sum, p) => sum + (p.amountPaid || 0), 0)
  const pendingAmount = myPayments.filter(p => p.status === 'Pending Verification').reduce((sum, p) => sum + (p.amountPaid || 0), 0)
  const remaining     = myFee ? Math.max(0, Number(myFee.totalAmount) - totalPaid - pendingAmount) : 0
  const isPaid        = myFee && (totalPaid + pendingAmount) >= Number(myFee.totalAmount)
  const isOverdue     = myFee && new Date(myFee.dueDate) < new Date() && !isPaid

  // All UTR numbers already submitted by this student (across all payments)
  const usedUtrs = myPayments
    .filter(p => p.utrNumber)
    .map(p => p.utrNumber.trim().toUpperCase())

  // ── State ─────────────────────────────────────────────────────────────────
  const [step, setStep]           = useState('amount') // amount | qr | utr | success
  const [payAmount, setPayAmount] = useState('')
  const [payError, setPayError]   = useState('')
  const [showModal, setShowModal] = useState(false)
  const [qrLoading, setQrLoading] = useState(true)
  const [qrKey, setQrKey]         = useState(0) // force re-render QR on amount change

  // UTR
  const [utrNumber, setUtrNumber] = useState('')
  const [utrDate, setUtrDate]     = useState(new Date().toISOString().split('T')[0])
  const [utrError, setUtrError]   = useState('')

  // ── Receipt ──────────────────────────────────────────────────────────────
  const [showReceiptList, setShowReceiptList] = useState(false)

  // Regenerate QR whenever payAmount changes (step=qr)
  useEffect(() => {
    if (step === 'qr') {
      setQrLoading(true)
      setQrKey(k => k + 1)
    }
  }, [payAmount, step])

  const openPayModal = () => {
    setStep('amount')
    setPayAmount(remaining.toString())
    setPayError('')
    setUtrNumber('')
    setUtrDate(new Date().toISOString().split('T')[0])
    setUtrError('')
    setQrLoading(true)
    setShowModal(true)
  }

  const closeModal = () => setShowModal(false)

  // Step 1 → 2: validate → show QR
  const handleProceedToQR = (e) => {
    e.preventDefault()
    setPayError('')
    if (!payAmount || isNaN(payAmount) || Number(payAmount) <= 0) {
      setPayError('Please enter a valid amount.'); return
    }
    if (Number(payAmount) > remaining) {
      setPayError(`Amount cannot exceed ₹${remaining.toLocaleString('en-IN')}.`); return
    }
    setQrLoading(true)
    setStep('qr')
  }

  // Step 2 → 3: "I have paid"
  const handleIPaid = async () => {
    await recordFeePayment({
      studentId:   currentUser.id,
      rollNo:      currentUser.rollNo,
      studentName: currentUser.name,
      feeId:       myFee.id,
      className:   myFee.className,
      department:  myFee.department,
      amountPaid:  Number(payAmount),
      status:      'Pending Verification',
      utrNumber:   '',
      utrDate:     '',
    })
    setStep('utr')
  }

  // Step 3 → 4: submit UTR — check duplicate
  const handleSubmitUTR = async (e) => {
    e.preventDefault()
    setUtrError('')

    const cleanUtr = utrNumber.trim().toUpperCase()
    if (!cleanUtr)   { setUtrError('UTR / Reference number is required.'); return }
    if (!utrDate)    { setUtrError('Payment date is required.'); return }

    // ── Duplicate UTR check ──
    if (usedUtrs.includes(cleanUtr)) {
      setUtrError('This UTR number has already been submitted. Please check your payment history.')
      return
    }

    // Also check in ALL feePayments (across all students — prevent reuse across students)
    const globalDuplicate = feePayments.some(p => p.utrNumber?.trim().toUpperCase() === cleanUtr)
    if (globalDuplicate) {
      setUtrError('This UTR number is already registered. Each UTR can only be used once.')
      return
    }

    // Find latest pending record for this student+fee without UTR
    const pending = [...feePayments]
      .filter(p => p.studentId === currentUser.id && p.feeId === myFee.id && p.status === 'Pending Verification' && !p.utrNumber)
      .sort((a, b) => (b.paidOn || '').localeCompare(a.paidOn || ''))

    if (pending.length > 0) {
      await updateFeePayment(pending[0].id, { utrNumber: cleanUtr, utrDate })
    }
    setStep('success')
  }

  // ── No fee structure ──────────────────────────────────────────────────────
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
        <p className="text-gray-500 text-sm mt-1">View your fee details and pay via UPI.</p>
      </div>

      {/* Fee Status Banner */}
      <div className={`rounded-2xl p-6 text-white bg-gradient-to-r ${
        isPaid ? 'from-green-500 to-emerald-600'
        : isOverdue ? 'from-red-500 to-rose-600'
        : 'from-indigo-600 to-purple-700'
      }`}>
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-white text-opacity-80 text-sm">{myFee.description || 'Fee Details'}</p>
            <h3 className="text-3xl font-black mt-1">₹{Number(myFee.totalAmount).toLocaleString('en-IN')}</h3>
            <p className="text-white text-opacity-70 text-xs mt-1">Total Fee Amount</p>
          </div>
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold bg-white ${
            isPaid ? 'text-green-700' : isOverdue ? 'text-red-700' : 'text-indigo-700'
          }`}>
            {isPaid ? '✅ PAID' : isOverdue ? '⚠️ OVERDUE' : '🔔 DUE'}
          </span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: 'Total',    value: `₹${Number(myFee.totalAmount).toLocaleString('en-IN')}` },
            { label: 'Verified', value: `₹${totalPaid.toLocaleString('en-IN')}` },
            { label: 'Pending',  value: `₹${pendingAmount.toLocaleString('en-IN')}` },
            { label: 'Balance',  value: `₹${remaining.toLocaleString('en-IN')}` },
          ].map(item => (
            <div key={item.label} className="bg-white bg-opacity-15 rounded-xl p-2 text-center">
              <p className="text-white font-black text-sm">{item.value}</p>
              <p className="text-white text-opacity-70 text-xs">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Fee Info */}
      <div className="bg-white rounded-2xl shadow-sm p-5">
        <h3 className="font-bold text-gray-700 mb-3">📋 Fee Details</h3>
        {[
          { label: 'Class',         value: myFee.className },
          { label: 'Department',    value: myFee.department },
          { label: 'Due Date',      value: myFee.dueDate, red: isOverdue },
          { label: 'Description',   value: myFee.description || '—' },
          { label: 'Payment Mode',  value: myFee.upiId ? '📱 UPI / QR Code' : '🏦 Bank Transfer' },
        ].map(item => (
          <div key={item.label} className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0">
            <span className="text-sm text-gray-500 font-medium">{item.label}</span>
            <span className={`text-sm font-semibold ${item.red ? 'text-red-600' : 'text-gray-800'}`}>{item.value}</span>
          </div>
        ))}
      </div>

      {/* Progress */}
      <div className="bg-white rounded-2xl shadow-sm p-5">
        <div className="flex justify-between text-sm mb-2">
          <span className="font-semibold text-gray-700">Payment Progress</span>
          <span className="font-bold text-indigo-700">
            {Math.round(((totalPaid + pendingAmount) / Number(myFee.totalAmount)) * 100)}%
          </span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
          <div className="h-4 rounded-full transition-all duration-700"
            style={{
              width: `${Math.min(100, ((totalPaid + pendingAmount) / Number(myFee.totalAmount)) * 100)}%`,
              background: isPaid ? '#22c55e' : 'linear-gradient(90deg,#6366f1,#a855f7)'
            }} />
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-1.5">
          <span className="text-indigo-600 font-medium">✅ Verified: ₹{totalPaid.toLocaleString('en-IN')}</span>
          {pendingAmount > 0 && <span className="text-yellow-600 font-medium">⏳ Pending: ₹{pendingAmount.toLocaleString('en-IN')}</span>}
        </div>
      </div>

      {/* Pay Button */}
      {!isPaid && remaining > 0 && (
        <button onClick={openPayModal}
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-700 text-white py-4 rounded-2xl font-bold text-base shadow-lg hover:shadow-xl hover:scale-[1.01] transition-all">
          📱 Pay ₹{remaining.toLocaleString('en-IN')} via UPI
        </button>
      )}
      {pendingAmount > 0 && !isPaid && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl px-4 py-3 text-sm text-yellow-700 text-center font-medium">
          ⏳ ₹{pendingAmount.toLocaleString('en-IN')} payment is pending admin verification.
        </div>
      )}

      {/* Payment History + Receipt Generator */}
      <div className="bg-white rounded-2xl shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-700">🧾 Payment History & Receipts</h3>
          {myPayments.filter(p => p.status === 'Verified').length > 0 && (
            <button onClick={() => setShowReceiptList(true)}
              className="flex items-center gap-1.5 bg-indigo-600 text-white text-xs px-3 py-2 rounded-xl font-semibold hover:bg-indigo-700 transition-colors">
              🧾 Download Receipt
            </button>
          )}
        </div>
        {myPayments.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-4">No payments yet.</p>
        ) : (
          <div className="space-y-2">
            {myPayments.map(p => (
              <div key={p.id} className={`border rounded-xl px-4 py-3 ${
                p.status === 'Verified'   ? 'bg-green-50 border-green-100'
                : p.status === 'Rejected' ? 'bg-red-50 border-red-100'
                : 'bg-yellow-50 border-yellow-100'
              }`}>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-bold text-gray-800">₹{Number(p.amountPaid).toLocaleString('en-IN')}</p>
                    <p className="text-xs text-gray-400 mt-0.5">Submitted: {p.paidOn}</p>
                    {p.utrNumber && <p className="text-xs font-mono font-semibold text-gray-700 mt-0.5">UTR: {p.utrNumber}</p>}
                    {p.utrDate   && <p className="text-xs text-gray-400">Payment Date: {p.utrDate}</p>}
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-bold whitespace-nowrap ${
                      p.status === 'Verified'   ? 'bg-green-100 text-green-700'
                      : p.status === 'Rejected' ? 'bg-red-100 text-red-600'
                      : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {p.status === 'Verified' ? '✅ Verified' : p.status === 'Rejected' ? '❌ Rejected' : '⏳ Pending'}
                    </span>
                    {p.status === 'Verified' && (
                      <button
                        onClick={() => generateReceiptPDF(p, currentUser, myFee)}
                        className="text-xs bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-2.5 py-1 rounded-lg font-semibold transition-colors flex items-center gap-1">
                        ⬇️ Receipt
                      </button>
                    )}
                  </div>
                </div>
                {p.status === 'Rejected' && (
                  <p className="text-xs text-red-500 mt-1.5">❗ Rejected by admin. Please re-submit with correct UTR.</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ══ Receipt List Modal ══ */}
      {showReceiptList && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-7">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-800">🧾 Download Receipt</h3>
              <button onClick={() => setShowReceiptList(false)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
            </div>
            <p className="text-sm text-gray-500 mb-4">Select a verified payment to download its receipt:</p>
            <div className="space-y-2">
              {myPayments.filter(p => p.status === 'Verified').map(p => (
                <button key={p.id}
                  onClick={() => { generateReceiptPDF(p, currentUser, myFee); setShowReceiptList(false) }}
                  className="w-full flex items-center justify-between bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 rounded-xl px-4 py-3 transition-colors text-left">
                  <div>
                    <p className="font-bold text-indigo-800">₹{Number(p.amountPaid).toLocaleString('en-IN')}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{p.utrDate || p.paidOn} • UTR: {p.utrNumber || '—'}</p>
                  </div>
                  <span className="text-indigo-600 font-bold text-sm">⬇️ PDF</span>
                </button>
              ))}
            </div>
            <button onClick={() => setShowReceiptList(false)}
              className="mt-4 w-full border border-gray-200 text-gray-600 py-2.5 rounded-xl font-medium text-sm hover:bg-gray-50">
              Close
            </button>
          </div>
        </div>
      )}

      {/* ══════════════ PAYMENT MODAL ══════════════ */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm max-h-[92vh] overflow-y-auto">

            {/* ── Step 1: Enter Amount ── */}
            {step === 'amount' && (
              <div className="p-7">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-xl font-bold text-gray-800">💳 Enter Amount</h3>
                  <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
                </div>

                <p className="text-sm text-gray-500 mb-4">
                  Balance: <span className="font-bold text-indigo-700">₹{remaining.toLocaleString('en-IN')}</span>
                </p>

                <form onSubmit={handleProceedToQR} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Amount to Pay (₹) *</label>
                    <input
                      type="number" value={payAmount} min="1" max={remaining}
                      onChange={e => { setPayAmount(e.target.value); setPayError('') }}
                      className="w-full border-2 border-indigo-200 rounded-xl px-4 py-3 text-2xl font-black text-center focus:outline-none focus:border-indigo-500"
                      placeholder="0"
                      autoFocus
                    />
                    {/* Quick % buttons */}
                    <div className="flex gap-2 mt-2">
                      {[25, 50, 75, 100].map(pct => (
                        <button key={pct} type="button"
                          onClick={() => { setPayAmount(Math.ceil(remaining * pct / 100).toString()); setPayError('') }}
                          className={`flex-1 text-xs py-2 rounded-lg font-bold transition-colors ${
                            Number(payAmount) === Math.ceil(remaining * pct / 100)
                              ? 'bg-indigo-600 text-white'
                              : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                          }`}>
                          {pct}%
                        </button>
                      ))}
                    </div>
                    {payAmount && !isNaN(payAmount) && Number(payAmount) > 0 && (
                      <p className="text-center text-xs text-gray-400 mt-2">
                        QR will be generated for <span className="font-bold text-indigo-700">₹{Number(payAmount).toLocaleString('en-IN')}</span>
                      </p>
                    )}
                  </div>

                  {payError && (
                    <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-3 py-2 text-sm">⚠️ {payError}</div>
                  )}

                  <div className="flex gap-3">
                    <button type="button" onClick={closeModal}
                      className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-semibold text-sm hover:bg-gray-50">
                      Cancel
                    </button>
                    <button type="submit"
                      className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-700 text-white py-3 rounded-xl font-semibold text-sm hover:shadow-md">
                      Generate QR →
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ── Step 2: QR Code ── */}
            {step === 'qr' && (
              <div className="p-7 text-center">
                <div className="flex items-center justify-between mb-4">
                  <button onClick={() => setStep('amount')} className="text-indigo-600 text-sm font-semibold hover:underline">← Edit Amount</button>
                  <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
                </div>

                <h3 className="text-xl font-bold text-gray-800 mb-1">Scan & Pay</h3>
                <p className="text-gray-500 text-sm mb-4">
                  Pay <span className="font-black text-indigo-700">₹{Number(payAmount).toLocaleString('en-IN')}</span> using any UPI app
                </p>

                {myFee.upiId ? (
                  <>
                    {/* QR Code — key changes with payAmount so it reloads */}
                    <div className="inline-flex flex-col items-center justify-center">
                      <div className="p-3 bg-white border-4 border-indigo-100 rounded-2xl shadow-lg relative">
                        {qrLoading && (
                          <div className="absolute inset-0 flex items-center justify-center bg-white rounded-xl">
                            <div className="text-center">
                              <div className="text-3xl mb-1 animate-pulse">📷</div>
                              <p className="text-xs text-gray-400">Generating QR...</p>
                            </div>
                          </div>
                        )}
                        <img
                          key={`qr-${qrKey}-${payAmount}`}
                          src={getUpiQrUrl(myFee.upiId, myFee.bankName || 'VSIT', payAmount)}
                          alt="UPI QR Code"
                          width={240} height={240}
                          className={`transition-opacity duration-300 ${qrLoading ? 'opacity-0' : 'opacity-100'}`}
                          onLoad={() => setQrLoading(false)}
                          onError={() => setQrLoading(false)}
                        />
                      </div>
                      {/* Amount badge below QR */}
                      <div className="mt-3 bg-indigo-600 text-white px-6 py-2 rounded-full font-black text-xl shadow">
                        ₹{Number(payAmount).toLocaleString('en-IN')}
                      </div>
                    </div>

                    {/* Payee name only — UPI ID hidden */}
                    <div className="bg-gray-50 rounded-xl px-4 py-3 mt-4 mb-4">
                      <p className="text-xs text-gray-400 mb-0.5">Pay to</p>
                      <p className="font-bold text-gray-800 text-base">{myFee.bankName || 'VSIT Fee Account'}</p>
                    </div>

                    <div className="bg-blue-50 rounded-xl px-4 py-3 mb-4 text-left text-xs text-blue-700 space-y-1">
                      <p className="font-semibold mb-1">How to pay:</p>
                      <p>1. Tap "Pay with UPI App" below — your UPI app will open</p>
                      <p>2. OR scan QR code from another device</p>
                      <p>3. Amount <span className="font-bold">₹{Number(payAmount).toLocaleString('en-IN')}</span> is auto-filled</p>
                      <p>4. Complete &amp; note the <span className="font-bold">UTR / Ref number</span></p>
                    </div>

                    {/* ── Pay with UPI App button — opens installed UPI app directly ── */}
                    <a
                      href={`upi://pay?pa=${encodeURIComponent(myFee.upiId)}&pn=${encodeURIComponent(myFee.bankName || 'VSIT')}&am=${payAmount}&cu=INR&tn=${encodeURIComponent('VSIT Fee Payment')}`}
                      onClick={e => {
                        // On desktop this won't work — show hint
                        if (!/android|iphone|ipad/i.test(navigator.userAgent)) {
                          e.preventDefault()
                          alert('UPI App payment works on mobile only. Please use QR code or open this page on your phone.')
                        }
                      }}
                      className="block w-full mb-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 rounded-2xl font-bold text-base shadow-md text-center hover:shadow-lg active:scale-95 transition-all"
                    >
                      📱 Pay with UPI App
                      <span className="block text-xs font-normal text-white text-opacity-80 mt-0.5">GPay • PhonePe • Paytm • BHIM</span>
                    </a>

                    <div className="flex items-center gap-2 my-2">
                      <div className="flex-1 h-px bg-gray-200" />
                      <span className="text-xs text-gray-400 font-medium">or scan QR</span>
                      <div className="flex-1 h-px bg-gray-200" />
                    </div>
                  </>
                ) : (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 mb-5 text-sm text-yellow-700">
                    ⚠️ UPI ID not configured by admin. Contact admin for payment details.
                  </div>
                )}

                <button onClick={handleIPaid}
                  className="w-full bg-white border-2 border-green-500 text-green-700 py-3.5 rounded-2xl font-bold text-sm hover:bg-green-50 transition-colors mt-1">
                  ✅ I Have Paid — Submit UTR Number
                </button>
              </div>
            )}

            {/* ── Step 3: Enter UTR ── */}
            {step === 'utr' && (
              <div className="p-7">
                <h3 className="text-xl font-bold text-gray-800 mb-1">🧾 Submit UTR Number</h3>
                <p className="text-sm text-gray-500 mb-4">Enter the UTR / Reference number from your UPI payment receipt to confirm your payment.</p>

                <div className="bg-green-50 border border-green-200 rounded-2xl px-4 py-3 mb-5">
                  <p className="text-xs text-gray-500">Amount Paid</p>
                  <p className="font-black text-green-700 text-2xl">₹{Number(payAmount).toLocaleString('en-IN')}</p>
                </div>

                <form onSubmit={handleSubmitUTR} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">UTR / Reference Number *</label>
                    <input type="text" value={utrNumber}
                      onChange={e => { setUtrNumber(e.target.value.toUpperCase()); setUtrError('') }}
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm font-mono font-bold tracking-wider focus:outline-none focus:border-indigo-500"
                      placeholder="e.g. 123456789012"
                      autoFocus />
                    <p className="text-xs text-gray-400 mt-1">📱 Find in your UPI app → Payment History → Transaction ID</p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Date of Payment *</label>
                    <input type="date" value={utrDate}
                      onChange={e => { setUtrDate(e.target.value); setUtrError('') }}
                      max={new Date().toISOString().split('T')[0]}
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500" />
                  </div>

                  {utrError && (
                    <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm font-medium">
                      ⚠️ {utrError}
                    </div>
                  )}

                  <button type="submit"
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-700 text-white py-4 rounded-2xl font-bold text-sm shadow-md hover:shadow-lg transition-all">
                    📤 Submit for Verification
                  </button>
                </form>
              </div>
            )}

            {/* ── Step 4: Success ── */}
            {step === 'success' && (
              <div className="p-7 text-center">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-4xl">✅</span>
                </div>
                <h3 className="text-2xl font-black text-green-600 mb-2">Submitted!</h3>
                <p className="text-gray-500 text-sm mb-5">Your payment is pending admin verification. You'll see the status update once verified.</p>

                <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 mb-5 text-left space-y-2.5">
                  {[
                    { label: 'Amount Paid',   value: `₹${Number(payAmount).toLocaleString('en-IN')}`, bold: true, color: 'text-green-700' },
                    { label: 'UTR Number',    value: utrNumber, mono: true, color: 'text-indigo-700' },
                    { label: 'Payment Date',  value: utrDate },
                    { label: 'Status',        value: '⏳ Pending Verification', color: 'text-yellow-700' },
                  ].map(item => (
                    <div key={item.label} className="flex justify-between items-center text-sm">
                      <span className="text-gray-500">{item.label}</span>
                      <span className={`font-semibold ${item.mono ? 'font-mono' : ''} ${item.color || 'text-gray-800'}`}>{item.value}</span>
                    </div>
                  ))}
                </div>

                <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-xs text-blue-700 mb-5 text-left">
                  ℹ️ Admin will verify your UTR and update your payment status. Keep your UTR safe for reference.
                </div>

                <button onClick={closeModal}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 rounded-2xl font-bold text-sm transition-colors">
                  Done ✓
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
