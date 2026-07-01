const generateReceiptData = (deposit, customer, agent) => {
  const receiptData = {
    receiptNumber: deposit.receiptNumber,
    date: new Date(deposit.date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }),
    customer: {
      name: customer.name,
      customerId: customer.customerId,
      phone: customer.phone,
      address: customer.address.street + ', ' + customer.address.area + ', ' + customer.address.city
    },
    agent: {
      name: agent.name,
      email: agent.email,
      phone: agent.phone
    },
    transaction: {
      amount: deposit.amount,
      paymentMethod: deposit.paymentMethod,
      remarks: deposit.remarks || 'Regular collection',
      commission: deposit.commission
    },
    company: {
      name: 'Pigmy Collection Services',
      address: 'Bangalore, Karnataka',
      phone: '+91-9876543210',
      email: 'info@pigmycollection.com'
    }
  };

  return receiptData;
};

const generateWhatsAppMessage = (receiptData) => {
  const message = "Receipt No: " + receiptData.receiptNumber + "\n" +
                 "Date: " + receiptData.date + "\n" +
                 "Customer: " + receiptData.customer.name + "\n" +
                 "Amount: Rs." + receiptData.transaction.amount + "\n" +
                 "Agent: " + receiptData.agent.name + "\n" +
                 "Thank you for your business!";

  return message;
};

module.exports = {
  generateReceiptData,
  generateWhatsAppMessage
};