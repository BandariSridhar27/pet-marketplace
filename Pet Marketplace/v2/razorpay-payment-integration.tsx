import React, { useState, useEffect } from 'react';
import { 
  CreditCard, Wallet, Building2, Smartphone, Shield, Lock,
  CheckCircle, XCircle, AlertCircle, Info, ArrowRight,
  Clock, DollarSign, FileText, TrendingUp, Package,
  Truck, User, Calendar, ChevronDown, RefreshCw
} from 'lucide-react';

// Mock Razorpay object
const mockRazorpay = {
  open: function(options) {
    console.log('Razorpay payment initiated with options:', options);
    // Simulate successful payment after 2 seconds
    setTimeout(() => {
      if (options.handler) {
        options.handler({
          razorpay_payment_id: 'pay_' + Math.random().toString(36).substr(2, 9),
          razorpay_order_id: options.order_id,
          razorpay_signature: 'sig_' + Math.random().toString(36).substr(2, 9)
        });
      }
    }, 2000);
  }
};

// Payment Component with Escrow
export function PaymentWithEscrow({ 
  orderId, 
  amount, 
  petDetails, 
  breederDetails,
  onPaymentSuccess,
  onPaymentFailure 
}) {
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [emiOption, setEmiOption] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [escrowStatus, setEscrowStatus] = useState('pending');
  const [showEscrowInfo, setShowEscrowInfo] = useState(false);

  const processingFee = amount * 0.02; // 2% processing fee
  const escrowFee = amount * 0.01; // 1% escrow fee
  const totalAmount = amount + processingFee + escrowFee;

  const emiOptions = [
    { months: 3, interest: 0, emi: Math.ceil(totalAmount / 3) },
    { months: 6, interest: 0, emi: Math.ceil(totalAmount / 6) },
    { months: 12, interest: 12, emi: Math.ceil((totalAmount * 1.12) / 12) }
  ];

  const paymentMethods = [
    { id: 'card', name: 'Credit/Debit Card', icon: CreditCard },
    { id: 'netbanking', name: 'Net Banking', icon: Building2 },
    { id: 'upi', name: 'UPI', icon: Smartphone },
    { id: 'wallet', name: 'Wallet', icon: Wallet }
  ];

  const initiatePayment = async () => {
    setIsProcessing(true);

    try {
      // Create Razorpay order
      const options = {
        key: 'rzp_test_key', // Replace with actual key
        amount: totalAmount * 100, // Amount in paise
        currency: 'INR',
        name: 'PetPals Marketplace',
        description: `Payment for ${petDetails.name}`,
        order_id: orderId,
        handler: function(response) {
          handlePaymentSuccess(response);
        },
        prefill: {
          name: 'Customer Name',
          email: 'customer@email.com',
          contact: '9999999999'
        },
        notes: {
          pet_id: petDetails.id,
          breeder_id: breederDetails.id,
          escrow_enabled: true
        },
        theme: {
          color: '#9333EA'
        },
        modal: {
          ondismiss: function() {
            setIsProcessing(false);
          }
        }
      };

      // Add EMI option if selected
      if (emiOption) {
        options.emi_options = {
          emi_duration: emiOption.months
        };
      }

      // Initialize Razorpay
      mockRazorpay.open(options);
    } catch (error) {
      console.error('Payment initiation failed:', error);
      setIsProcessing(false);
      onPaymentFailure(error);
    }
  };

  const handlePaymentSuccess = (response) => {
    setIsProcessing(false);
    setEscrowStatus('active');
    
    // Payment successful, funds moved to escrow
    const escrowDetails = {
      paymentId: response.razorpay_payment_id,
      orderId: response.razorpay_order_id,
      amount: totalAmount,
      escrowReleaseDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      status: 'active'
    };

    onPaymentSuccess({
      ...response,
      escrowDetails
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Secure Payment</h2>
        <div className="flex items-center text-sm text-gray-600">
          <Shield className="w-4 h-4 mr-1 text-green-600" />
          <span>Protected by Escrow Service</span>
          <button
            onClick={() => setShowEscrowInfo(true)}
            className="ml-2 text-purple-600 hover:text-purple-700"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Order Summary */}
      <div className="bg-gray-50 rounded-xl p-4 mb-6">
        <h3 className="font-semibold text-gray-800 mb-3">Order Summary</h3>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Pet: {petDetails.name}</span>
            <span className="font-medium">₹{amount.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Processing Fee</span>
            <span className="font-medium">₹{processingFee.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Escrow Protection Fee</span>
            <span className="font-medium">₹{escrowFee.toLocaleString()}</span>
          </div>
          <div className="border-t pt-2 mt-2">
            <div className="flex justify-between">
              <span className="font-semibold text-gray-800">Total Amount</span>
              <span className="text-xl font-bold text-purple-600">₹{totalAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="mb-6">
        <h3 className="font-semibold text-gray-800 mb-3">Payment Method</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {paymentMethods.map((method) => {
            const Icon = method.icon;
            return (
              <button
                key={method.id}
                onClick={() => setPaymentMethod(method.id)}
                className={`p-3 rounded-lg border-2 transition-all ${
                  paymentMethod === method.id
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Icon className={`w-5 h-5 mx-auto mb-1 ${
                  paymentMethod === method.id ? 'text-purple-600' : 'text-gray-600'
                }`} />
                <p className={`text-xs ${
                  paymentMethod === method.id ? 'text-purple-600 font-medium' : 'text-gray-600'
                }`}>
                  {method.name}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* EMI Options */}
      <div className="mb-6">
        <h3 className="font-semibold text-gray-800 mb-3">EMI Options (Optional)</h3>
        <div className="space-y-2">
          <button
            onClick={() => setEmiOption(null)}
            className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
              emiOption === null
                ? 'border-purple-500 bg-purple-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`font-medium ${emiOption === null ? 'text-purple-600' : 'text-gray-700'}`}>
                Pay in Full
              </span>
              <span className={`font-bold ${emiOption === null ? 'text-purple-600' : 'text-gray-800'}`}>
                ₹{totalAmount.toLocaleString()}
              </span>
            </div>
          </button>

          {emiOptions.map((option) => (
            <button
              key={option.months}
              onClick={() => setEmiOption(option)}
              className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
                emiOption?.months === option.months
                  ? 'border-purple-500 bg-purple-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className={`font-medium ${
                    emiOption?.months === option.months ? 'text-purple-600' : 'text-gray-700'
                  }`}>
                    {option.months} Months EMI
                  </span>
                  {option.interest > 0 && (
                    <span className="text-xs text-gray-500 ml-2">
                      ({option.interest}% interest)
                    </span>
                  )}
                </div>
                <div className="text-right">
                  <span className={`font-bold ${
                    emiOption?.months === option.months ? 'text-purple-600' : 'text-gray-800'
                  }`}>
                    ₹{option.emi.toLocaleString()}/mo
                  </span>
                  {option.interest > 0 && (
                    <p className="text-xs text-gray-500">
                      Total: ₹{(option.emi * option.months).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Escrow Information */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <div className="flex items-start space-x-3">
          <Lock className="w-5 h-5 text-blue-600 mt-0.5" />
          <div className="flex-1">
            <h4 className="font-medium text-blue-800 mb-1">Escrow Protection</h4>
            <p className="text-sm text-blue-700">
              Your payment will be held securely in escrow until you confirm receipt of your pet. 
              The breeder will receive payment only after successful delivery and your confirmation.
            </p>
          </div>
        </div>
      </div>

      {/* Pay Button */}
      <button
        onClick={initiatePayment}
        disabled={isProcessing}
        className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
      >
        {isProcessing ? (
          <>
            <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <Lock className="w-5 h-5 mr-2" />
            Pay Securely ₹{emiOption ? `${emiOption.emi}/mo` : totalAmount.toLocaleString()}
          </>
        )}
      </button>

      {/* Escrow Info Modal */}
      {showEscrowInfo && (
        <EscrowInfoModal onClose={() => setShowEscrowInfo(false)} />
      )}
    </div>
  );
}

// Escrow Management Dashboard
export function EscrowDashboard({ userType = 'buyer' }) {
  const [activeTab, setActiveTab] = useState('active');
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  // Mock escrow transactions
  const transactions = [
    {
      id: 'ESC001',
      orderId: 'ORD123',
      petName: 'Buddy',
      petBreed: 'Golden Retriever',
      amount: 35000,
      breederName: 'Happy Tails Kennel',
      buyerName: 'Rahul Sharma',
      status: 'active',
      createdDate: '2024-01-20',
      releaseDate: '2024-01-27',
      deliveryStatus: 'in_transit'
    },
    {
      id: 'ESC002',
      orderId: 'ORD124',
      petName: 'Luna',
      petBreed: 'Persian Cat',
      amount: 25000,
      breederName: 'Purrfect Paws',
      buyerName: 'Ananya Verma',
      status: 'released',
      createdDate: '2024-01-15',
      releaseDate: '2024-01-22',
      deliveryStatus: 'delivered'
    }
  ];

  const stats = {
    totalInEscrow: transactions.filter(t => t.status === 'active').reduce((sum, t) => sum + t.amount, 0),
    totalReleased: transactions.filter(t => t.status === 'released').reduce((sum, t) => sum + t.amount, 0),
    activeTransactions: transactions.filter(t => t.status === 'active').length,
    completedTransactions: transactions.filter(t => t.status === 'released').length
  };

  const handleReleasePayment = (transactionId) => {
    // Handle payment release
    console.log('Releasing payment for transaction:', transactionId);
  };

  const handleDisputeTransaction = (transactionId) => {
    // Handle dispute
    console.log('Initiating dispute for transaction:', transactionId);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm">
      {/* Header */}
      <div className="p-6 border-b">
        <h2 className="text-xl font-bold text-gray-800">Escrow Management</h2>
        <p className="text-sm text-gray-600 mt-1">
          Track and manage your secure payment transactions
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-6 border-b">
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">In Escrow</p>
              <p className="text-2xl font-bold text-gray-800">₹{stats.totalInEscrow.toLocaleString()}</p>
            </div>
            <Lock className="w-8 h-8 text-gray-400" />
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Released</p>
              <p className="text-2xl font-bold text-green-600">₹{stats.totalReleased.toLocaleString()}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-400" />
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active</p>
              <p className="text-2xl font-bold text-blue-600">{stats.activeTransactions}</p>
            </div>
            <Clock className="w-8 h-8 text-blue-400" />
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-gray-800">{stats.completedTransactions}</p>
            </div>
            <Package className="w-8 h-8 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 p-1 bg-gray-100">
        {['active', 'released', 'disputed', 'all'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
              activeTab === tab
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Transactions List */}
      <div className="p-6">
        <div className="space-y-3">
          {transactions
            .filter(t => activeTab === 'all' || t.status === activeTab)
            .map((transaction) => (
              <div
                key={transaction.id}
                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Lock className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800">
                        {transaction.petName} - {transaction.petBreed}
                      </h4>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                        <span>Order #{transaction.orderId}</span>
                        <span>•</span>
                        <span>{userType === 'buyer' ? transaction.breederName : transaction.buyerName}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-gray-800">₹{transaction.amount.toLocaleString()}</p>
                    <EscrowStatusBadge status={transaction.status} />
                  </div>
                </div>

                {transaction.status === 'active' && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-sm">
                        <div className="flex items-center text-gray-600">
                          <Calendar className="w-4 h-4 mr-1" />
                          <span>Release on {transaction.releaseDate}</span>
                        </div>
                        <div className="flex items-center text-blue-600">
                          <Truck className="w-4 h-4 mr-1" />
                          <span className="capitalize">{transaction.deliveryStatus.replace('_', ' ')}</span>
                        </div>
                      </div>
                      {userType === 'buyer' && (
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleReleasePayment(transaction.id)}
                            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium"
                          >
                            Release Payment
                          </button>
                          <button
                            onClick={() => handleDisputeTransaction(transaction.id)}
                            className="px-4 py-2 border-2 border-red-500 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-sm font-medium"
                          >
                            Dispute
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

// Escrow Status Badge
function EscrowStatusBadge({ status }) {
  const statusConfig = {
    active: { color: 'bg-blue-100 text-blue-700', text: 'In Escrow' },
    released: { color: 'bg-green-100 text-green-700', text: 'Released' },
    disputed: { color: 'bg-red-100 text-red-700', text: 'Disputed' },
    refunded: { color: 'bg-gray-100 text-gray-700', text: 'Refunded' }
  };

  const config = statusConfig[status] || statusConfig.active;

  return (
    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${config.color} mt-1`}>
      {config.text}
    </span>
  );
}

// Escrow Info Modal
function EscrowInfoModal({ onClose }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800">How Escrow Protection Works</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="space-y-6">
            {/* Timeline */}
            <div className="relative">
              {[
                {
                  step: 1,
                  title: 'Payment Secured',
                  description: 'Your payment is held securely in escrow account',
                  icon: CreditCard
                },
                {
                  step: 2,
                  title: 'Pet Delivery',
                  description: 'Breeder ships the pet with tracking information',
                  icon: Truck
                },
                {
                  step: 3,
                  title: 'Inspection Period',
                  description: 'You have 48 hours to inspect and confirm receipt',
                  icon: Clock
                },
                {
                  step: 4,
                  title: 'Payment Release',
                  description: 'Payment is released to breeder after your confirmation',
                  icon: CheckCircle
                }
              ].map((item, index) => {
                const Icon = item.icon;
                return (
                  <div key={item.step} className="flex items-start space-x-4 mb-6">
                    <div className="relative">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                        <Icon className="w-5 h-5 text-purple-600" />
                      </div>
                      {index < 3 && (
                        <div className="absolute top-10 left-1/2 transform -translate-x-1/2 w-0.5 h-12 bg-gray-300" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-800">Step {item.step}: {item.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Benefits */}
            <div className="bg-purple-50 rounded-lg p-4">
              <h4 className="font-semibold text-purple-800 mb-3">Benefits of Escrow Protection</h4>
              <ul className="space-y-2">
                <li className="flex items-center text-sm text-purple-700">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  100% payment security for buyers
                </li>
                <li className="flex items-center text-sm text-purple-700">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Guaranteed payment for verified breeders
                </li>
                <li className="flex items-center text-sm text-purple-700">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Dispute resolution support
                </li>
                <li className="flex items-center text-sm text-purple-700">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Transparent transaction tracking
                </li>
              </ul>
            </div>

            {/* FAQs */}
            <div>
              <h4 className="font-semibold text-gray-800 mb-3">Frequently Asked Questions</h4>
              <div className="space-y-3">
                <details className="group">
                  <summary className="flex items-center justify-between cursor-pointer text-gray-700 hover:text-gray-900">
                    <span className="font-medium">What happens if I'm not satisfied with the pet?</span>
                    <ChevronDown className="w-4 h-4 group-open:rotate-180 transition-transform" />
                  </summary>
                  <p className="mt-2 text-sm text-gray-600 pl-4">
                    You can raise a dispute within 48 hours of delivery. Our team will investigate and help resolve the issue.
                  </p>
                </details>
                <details className="group">
                  <summary className="flex items-center justify-between cursor-pointer text-gray-700 hover:text-gray-900">
                    <span className="font-medium">When will the breeder receive payment?</span>
                    <ChevronDown className="w-4 h-4 group-open:rotate-180 transition-transform" />
                  </summary>
                  <p className="mt-2 text-sm text-gray-600 pl-4">
                    Payment is released to the breeder after you confirm receipt or after the 48-hour inspection period expires.
                  </p>
                </details>
                <details className="group">
                  <summary className="flex items-center justify-between cursor-pointer text-gray-700 hover:text-gray-900">
                    <span className="font-medium">Is there any additional fee for escrow?</span>
                    <ChevronDown className="w-4 h-4 group-open:rotate-180 transition-transform" />
                  </summary>
                  <p className="mt-2 text-sm text-gray-600 pl-4">
                    Yes, there's a 1% escrow protection fee that ensures secure transactions for both parties.
                  </p>
                </details>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors font-medium"
            >
              Got it, thanks!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Main Demo Component
export default function PaymentDemo() {
  const [showPayment, setShowPayment] = useState(true);
  const [paymentComplete, setPaymentComplete] = useState(false);

  const mockPetDetails = {
    id: 'PET001',
    name: 'Buddy',
    breed: 'Golden Retriever',
    age: '3 months',
    price: 35000
  };

  const mockBreederDetails = {
    id: 'BR001',
    name: 'Happy Tails Kennel',
    verified: true
  };

  const handlePaymentSuccess = (response) => {
    console.log('Payment successful:', response);
    setPaymentComplete(true);
  };

  const handlePaymentFailure = (error) => {
    console.error('Payment failed:', error);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {showPayment && !paymentComplete && (
          <PaymentWithEscrow
            orderId="ORD123456"
            amount={mockPetDetails.price}
            petDetails={mockPetDetails}
            breederDetails={mockBreederDetails}
            onPaymentSuccess={handlePaymentSuccess}
            onPaymentFailure={handlePaymentFailure}
          />
        )}

        {paymentComplete && (
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Payment Successful!</h2>
            <p className="text-gray-600 mb-6">
              Your payment has been secured in escrow. You will receive delivery updates soon.
            </p>
            <div className="bg-green-50 rounded-lg p-4 mb-6">
              <p className="text-green-800 font-medium">Escrow ID: ESC001234</p>
              <p className="text-sm text-green-700 mt-1">
                Payment will be released after successful delivery confirmation
              </p>
            </div>
            <button
              onClick={() => setShowPayment(false)}
              className="bg-purple-500 text-white px-6 py-3 rounded-lg hover:bg-purple-600 transition-colors font-medium"
            >
              View Escrow Dashboard
            </button>
          </div>
        )}

        {!showPayment && (
          <EscrowDashboard userType="buyer" />
        )}
      </div>
    </div>
  );
}