'use client';

import { useState } from 'react';
import { Calculator, DollarSign, Percent, Calendar } from 'lucide-react';

export default function MortgageCalculator() {
  const [homePrice, setHomePrice] = useState(650000);
  const [downPayment, setDownPayment] = useState(130000);
  const [interestRate, setInterestRate] = useState(7.5);
  const [loanTerm, setLoanTerm] = useState(30);

  const downPct = Math.round((downPayment / homePrice) * 100);
  const loanAmount = homePrice - downPayment;
  const monthlyRate = interestRate / 100 / 12;
  const numPayments = loanTerm * 12;

  const monthlyPayment =
    loanAmount > 0 && monthlyRate > 0
      ? (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) /
        (Math.pow(1 + monthlyRate, numPayments) - 1)
      : 0;

  const totalPayment = monthlyPayment * numPayments;
  const totalInterest = totalPayment - loanAmount;

  const fmt = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 lg:p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-ocean-500 flex items-center justify-center">
          <Calculator className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="font-display font-bold text-gray-900 text-xl">Mortgage Calculator</h2>
          <p className="text-sm text-gray-500">Bahamian bank rates • BSD/USD parity</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Inputs */}
        <div className="space-y-5">
          {/* Home Price */}
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm font-semibold text-gray-700">Home Price</label>
              <span className="text-sm font-bold text-ocean-500">{fmt(homePrice)}</span>
            </div>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="number"
                value={homePrice}
                onChange={(e) => setHomePrice(Number(e.target.value))}
                className="input-field pl-9"
                min={50000}
                max={50000000}
                step={10000}
              />
            </div>
            <input
              type="range"
              min={100000}
              max={10000000}
              step={25000}
              value={homePrice}
              onChange={(e) => setHomePrice(Number(e.target.value))}
              className="w-full mt-2 accent-ocean-500"
            />
          </div>

          {/* Down Payment */}
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm font-semibold text-gray-700">Down Payment</label>
              <span className="text-sm font-bold text-ocean-500">
                {fmt(downPayment)} <span className="font-normal text-gray-500">({downPct}%)</span>
              </span>
            </div>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="number"
                value={downPayment}
                onChange={(e) => setDownPayment(Math.min(Number(e.target.value), homePrice))}
                className="input-field pl-9"
                min={0}
                max={homePrice}
                step={5000}
              />
            </div>
            <input
              type="range"
              min={0}
              max={homePrice}
              step={5000}
              value={downPayment}
              onChange={(e) => setDownPayment(Number(e.target.value))}
              className="w-full mt-2 accent-ocean-500"
            />
          </div>

          {/* Interest Rate */}
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm font-semibold text-gray-700">Interest Rate</label>
              <span className="text-sm font-bold text-ocean-500">{interestRate}%</span>
            </div>
            <div className="relative">
              <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="number"
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="input-field pl-9"
                min={1}
                max={20}
                step={0.25}
              />
            </div>
            <input
              type="range"
              min={3}
              max={15}
              step={0.25}
              value={interestRate}
              onChange={(e) => setInterestRate(Number(e.target.value))}
              className="w-full mt-2 accent-ocean-500"
            />
            <p className="text-xs text-gray-400 mt-1">Typical Bahamian bank rate: 6.5–8.5% for qualifying borrowers</p>
          </div>

          {/* Loan Term */}
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm font-semibold text-gray-700">Loan Term</label>
              <span className="text-sm font-bold text-ocean-500">{loanTerm} years</span>
            </div>
            <div className="flex gap-2">
              {[10, 15, 20, 25, 30].map((yr) => (
                <button
                  key={yr}
                  onClick={() => setLoanTerm(yr)}
                  className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                    loanTerm === yr
                      ? 'bg-ocean-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-600 hover:bg-ocean-50 hover:text-ocean-600'
                  }`}
                >
                  {yr}yr
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="bg-gradient-to-br from-ocean-500 to-ocean-700 rounded-2xl p-6 text-white flex flex-col justify-between">
          <div>
            <p className="text-ocean-100 text-sm font-medium mb-1">Estimated Monthly Payment</p>
            <p className="font-display text-5xl font-bold mb-1">{fmt(monthlyPayment)}</p>
            <p className="text-ocean-200 text-sm">Principal & Interest only</p>
          </div>

          <div className="my-6 border-t border-ocean-400" />

          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-ocean-100 text-sm">Loan Amount</span>
              <span className="font-semibold">{fmt(loanAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ocean-100 text-sm">Total Payment ({loanTerm}yr)</span>
              <span className="font-semibold">{fmt(totalPayment)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ocean-100 text-sm">Total Interest</span>
              <span className="font-semibold text-sand-300">{fmt(totalInterest)}</span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-ocean-400 space-y-2">
            <p className="text-ocean-200 text-xs font-semibold uppercase tracking-wide">Bahamian Lenders</p>
            <div className="flex flex-wrap gap-2">
              {['RBC Bahamas', 'CIBC FirstCaribbean', 'Bank of The Bahamas', 'Scotiabank'].map((bank) => (
                <span key={bank} className="text-xs bg-white/15 px-2.5 py-1 rounded-full text-white">
                  {bank}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
