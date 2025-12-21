import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Lock, Smartphone, ShieldCheck, Copy, Hash, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface PaymentProps {
  upiId: string;
  amount: number;
  onSuccess: (txnId: string) => void; // Fixed: now expects txnId string
  onCancel: () => void;
}

export function PaymentScreen({ upiId, amount, onSuccess, onCancel }: PaymentProps) {
  const [txnId, setTxnId] = useState('');
  const [error, setError] = useState('');

  // Standard UPI deep link format
  const upiUrl = `upi://pay?pa=${upiId}&pn=SpicyDares&am=${amount}&cu=INR`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(upiId);
    // You can replace alert with a toast notification if available
    alert("UPI ID Copied!");
  };

  const handleVerify = () => {
    // Basic validation: Transaction IDs are typically 12 digits
    if (txnId.trim().length < 10) {
      setError('Please enter a valid Transaction ID / Ref No.');
      return;
    }
    // Call the parent function with the state value
    onSuccess(txnId);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-start p-6 text-center overflow-y-auto"
    >
      <div className="w-full max-w-sm pt-8 pb-12 my-auto">
        <div className="mb-6 flex flex-col items-center">
          <div className="bg-red-500/20 p-4 rounded-full mb-4">
            <Lock className="text-red-500 w-8 h-8" />
          </div>
          <h2 className="text-3xl font-black text-white uppercase tracking-tighter italic">Unlock Extreme</h2>
          <p className="text-slate-400 text-sm mt-2 font-medium">Pay ₹{amount} to reveal all dares</p>
        </div>

        {/* QR CODE BOX */}
        <div className="bg-white p-6 rounded-[2.5rem] shadow-[0_0_50px_rgba(255,255,255,0.1)] mb-6 flex flex-col items-center">
          <QRCodeSVG 
            value={upiUrl} 
            size={180}
            level="H"
            includeMargin={false}
          />
          <div className="mt-4 flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-full border border-slate-200 w-full justify-between">
             <span className="text-[10px] font-mono text-slate-600 font-bold overflow-hidden text-ellipsis whitespace-nowrap">
                {upiId}
             </span>
             <button onClick={copyToClipboard} className="text-slate-400 hover:text-black shrink-0">
                <Copy size={14} />
             </button>
          </div>
        </div>

        <div className="space-y-4 w-full">
          {/* STEP 1: OPEN APP */}
          <a 
            href={upiUrl}
            className="flex items-center justify-center gap-3 w-full bg-white text-black py-4 rounded-2xl font-black shadow-lg active:scale-95 transition-all"
          >
            <Smartphone size={20} /> OPEN UPI APP
          </a>

          {/* STEP 2: INPUT TXN ID */}
          <div className="bg-slate-900/80 border border-white/10 rounded-[2rem] p-5 text-left shadow-inner">
            <label className="flex items-center gap-2 text-slate-400 text-[10px] font-bold mb-3 uppercase tracking-widest px-1">
              <Hash size={12} className="text-red-500" /> Enter Transaction ID / UTR
            </label>
            
            <input 
              type="text"
              placeholder="12-digit Ref No."
              value={txnId}
              onChange={(e) => {
                setTxnId(e.target.value.replace(/\D/g, '')); // Numbers only
                setError('');
              }}
              className="w-full bg-black/50 border border-white/10 rounded-xl py-4 px-4 text-white font-mono text-lg mb-2 focus:border-red-500/50 outline-none transition-all placeholder:text-slate-700"
            />
            
            {error && (
              <p className="text-red-500 text-[10px] flex items-center gap-1 mb-3 px-1">
                <AlertCircle size={10} /> {error}
              </p>
            )}

            <button 
              onClick={handleVerify}
              className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-black rounded-xl shadow-xl active:scale-95 transition-all"
            >
              <ShieldCheck size={20} /> UNLOCK NOW
            </button>
          </div>

          <button onClick={onCancel} className="text-slate-600 text-sm font-medium pt-2 hover:text-slate-400 transition-colors">
            Maybe later
          </button>
        </div>
      </div>
    </motion.div>
  );
}