
'use client';

// Marathi number words (0 to 99)
const marathiNumbers = [
    'शून्य', 'एक', 'दोन', 'तीन', 'चार', 'पाच', 'सहा', 'सात', 'आठ', 'नऊ',
    'दहा', 'अकरा', 'बारा', 'तेरा', 'चौदा', 'पंधरा', 'सोळा', 'सतरा',
    'अठरा', 'एकोणीस', 'वीस', 'एकवीस', 'बावीस', 'तेवीस', 'चोवीस',
    'पंचवीस', 'सव्वीस', 'सत्तावीस', 'अठ्ठावीस', 'एकोणतीस', 'तीस',
    'एकतीस', 'बत्तीस', 'तेहतीस', 'चौतीस', 'पस्तीस', 'छत्तीस',
    'सदतीस', 'अडतीस', 'एकोणचाळीस', 'चाळीस', 'एक्केचाळीस',
    'बेचाळीस', 'त्रेचाळीस', 'चव्वेचाळीस', 'पंचेचाळीस', 'शेहेचाळीस',
    'सत्तेचाळीस', 'अठ्ठेचाळीस', 'एकोणपन्नास', 'पन्नास',
    'एकावन्न', 'बावन्न', 'त्रेपन्न', 'चौपन्न', 'पंचावन्न',
    'छप्पन्न', 'सत्तावन्न', 'अठ्ठावन्न', 'एकोणसाठ', 'साठ',
    'एकसष्ट', 'बासष्ट', 'त्रेसष्ट', 'चौसष्ट', 'पासष्ट',
    'सहासष्ट', 'सदुसष्ट', 'अडुसष्ट', 'एकोणसत्तर', 'सत्तर',
    'एकाहत्तर', 'बहात्तर', 'त्र्याहत्तर', 'चौऱ्याहत्तर',
    'पंच्याहत्तर', 'शहात्तर', 'सत्याहत्तर', 'अठ्ठ्याहत्तर',
    'एकोणऐंशी', 'ऐंशी', 'एक्याऐंशी', 'ब्याऐंशी', 'त्र्याऐंशी',
    'चौर्‍याऐंशी', 'पंच्याऐंशी', 'शहाऐंशी', 'सत्याऐंशी',
    'अठ्ठ्याऐंशी', 'एकोणनव्वद', 'नव्वद', 'एक्याण्णव',
    'ब्याण्णव', 'त्र्याण्णव', 'चौऱ्याण्णव', 'पंच्याण्णव',
    'शहाण्णव', 'सत्त्याण्णव', 'अठ्ठ्याण्णव', 'नव्याण्णव'
];

// Convert a number up to 99 into Marathi words
const numberToMarathi = (number) => {
    return marathiNumbers[number] || '';
};

// Convert rupees into Marathi words
const rupeesToMarathi = (number) => {
    if (number === 0) return 'शून्य';

    const words = [];

    const crore = Math.floor(number / 10000000);
    number %= 10000000;

    const lakh = Math.floor(number / 100000);
    number %= 100000;

    const thousand = Math.floor(number / 1000);
    number %= 1000;

    const hundred = Math.floor(number / 100);
    const remainder = number % 100;

    if (crore > 0) {
        words.push(`${numberToMarathi(crore)} कोटी`);
    }

    if (lakh > 0) {
        words.push(`${numberToMarathi(lakh)} लाख`);
    }

    if (thousand > 0) {
        words.push(`${numberToMarathi(thousand)} हजार`);
    }

    if (hundred > 0) {
        const hundredWords = [
            '', 'एकशे', 'दोनशे', 'तीनशे', 'चारशे',
            'पाचशे', 'सहाशे', 'सातशे', 'आठशे', 'नऊशे'
        ];

        words.push(hundredWords[hundred]);
    }

    if (remainder > 0) {
        words.push(numberToMarathi(remainder));
    }

    return words.join(' ');
};

// Convert amount into Marathi words
const amountToMarathiWords = (amount) => {
    const cleanedAmount = String(amount ?? '')
        .replace(/,/g, '')
        .replace(/₹/g, '')
        .trim();

    const numericAmount = Number(cleanedAmount);

    if (
        cleanedAmount === '' ||
        !Number.isFinite(numericAmount) ||
        numericAmount < 0
    ) {
        return '';
    }

    const totalPaise = Math.round(numericAmount * 100);

    const rupees = Math.floor(totalPaise / 100);
    const paise = totalPaise % 100;

    const rupeeWords = `${rupeesToMarathi(rupees)} रुपये`;

    if (paise > 0) {
        return `${rupeeWords} आणि ${numberToMarathi(paise)} पैसे फक्त`;
    }

    return `${rupeeWords} फक्त`;
};

export default function ReceiptTemplate({ receipt }) {
    const numericAmount = Number(
        String(receipt.amount ?? '').replace(/,/g, '').replace(/₹/g, '').trim()
    );

    const amountInWords = amountToMarathiWords(receipt.amount);

    const isCancelled = receipt.status === 'Cancelled';
    const paymentStatus = receipt.paymentStatus || 'Received';

    const paymentStatusLabels = {
        Received: 'प्राप्त झाले',
        Pending: 'बँक क्लिअरन्स प्रलंबित',
        Cleared: 'बँकेत जमा झाले',
        Bounced: 'चेक बाऊन्स झाला',
        Failed: 'पेमेंट अयशस्वी'
    };

    const isCheque = receipt.paymentMode === 'चेक';

    const chequeDetails = receipt.chequeDetails || {};

    return (
        <div className="receipt-container max-w-3xl mx-auto bg-[#FFFDF8] border-4 border-double border-[#D97724] rounded-xl p-6 shadow-md relative overflow-hidden">

            {/* Cancelled Watermark */}
            {isCancelled && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-10 overflow-hidden">
                    <div className="rotate-[-25deg] border-4 border-red-600/20 px-8 py-4 text-red-600/15 text-5xl md:text-6xl font-extrabold whitespace-nowrap">
                        CANCELLED
                    </div>
                </div>
            )}

            <div className="relative z-0">

                {/* Header Section */}
                <div className="flex items-center justify-between border-b-2 border-orange-200 pb-4">
                    <img
                        src="/images/dadaji.png"
                        alt="श्री दादाजी"
                        className="w-24 h-24 object-contain rounded-lg"
                    />

                    <div className="text-center flex-1 px-2">
                        <h1 className="text-3xl font-extrabold text-[#8B1E1E]">
                            जय श्री दादाजी, सांगवी
                        </h1>

                        <p className="text-sm font-semibold text-[#6B1414] mt-1">
                            सांगवी, ता. नाशिक, जि. नाशिक
                        </p>

                        <div className="inline-block mt-2 bg-gradient-to-r from-[#E65C19] to-[#C8430E] text-white font-bold px-8 py-1 rounded-full text-lg shadow-sm">
                            {isCancelled ? 'रद्द केलेली देणगी पावती' : 'देणगी पावती'}
                        </div>
                    </div>

                    <img
                        src="/images/temple.png"
                        alt="मंदिर"
                        className="w-24 h-24 object-cover rounded-lg border border-orange-200"
                    />
                </div>

                {/* Cancellation Notice */}
                {isCancelled && (
                    <div className="my-4 rounded-lg border-2 border-red-500 bg-red-50 p-4 text-center">
                        <h2 className="text-2xl font-extrabold text-red-700">
                            रद्द केलेली पावती
                        </h2>

                        <p className="mt-1 font-bold text-red-700">
                            ही पावती वैध देणगीची पावती नाही.
                        </p>

                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-red-800 text-left">
                            <p>
                                <strong>रद्द दिनांक :</strong>{' '}
                                {receipt.cancelledAt || '—'}
                            </p>

                            <p>
                                <strong>रद्द करण्याचे कारण :</strong>{' '}
                                {receipt.cancellationReason || '—'}
                            </p>
                        </div>
                    </div>
                )}

                {/* Receipt Metadata */}
                <div className="flex justify-between items-center py-3 border-b border-orange-200 text-base font-bold text-gray-800">
                    <div>
                        पावती क्रमांक :
                        <span className="text-[#8B1E1E]">
                            {receipt.receiptNo}
                        </span>
                    </div>

                    <div>
                        दिनांक : <span>{receipt.date}</span>
                    </div>
                </div>

                {/* Receipt Details */}
                <div className="divide-y divide-orange-100 text-base">

                    <div className="py-2.5 flex">
                        <span className="w-40 font-semibold text-gray-700">
                            भक्ताचे नाव
                        </span>
                        <span className="font-bold text-gray-900">
                            : {receipt.devoteeName}
                        </span>
                    </div>

                    <div className="py-2.5 flex">
                        <span className="w-40 font-semibold text-gray-700">
                            मोबाईल नंबर
                        </span>
                        <span className="font-medium text-gray-900">
                            : {receipt.mobile}
                        </span>
                    </div>

                    <div className="py-2.5 flex">
                        <span className="w-40 font-semibold text-gray-700">
                            देणगी प्रकार
                        </span>
                        <span className="font-medium text-gray-900">
                            : {receipt.donationType}
                        </span>
                    </div>

                    <div className="py-2.5 flex">
                        <span className="w-40 font-semibold text-gray-700 shrink-0">
                            पेमेंट पद्धत
                        </span>

                        <span className="font-medium text-gray-900">
                            : {receipt.paymentMode}
                            {receipt.paymentMode === 'ऑनलाइन' && receipt.transactionId
                                ? ` (${receipt.transactionId})`
                                : ''}
                        </span>
                    </div>

                    {receipt.paymentMode === 'चेक' && (
                        <div className="py-2.5 flex">
                            <span className="w-40 font-semibold text-gray-700 shrink-0">
                                पेमेंट स्थिती
                            </span>

                            <span className={`font-bold ${receipt.paymentStatus === 'Cleared'
                                ? 'text-green-700'
                                : receipt.paymentStatus === 'Bounced'
                                    ? 'text-red-700'
                                    : 'text-orange-700'
                                }`}>
                                : {{
                                    Pending: 'बँक क्लिअरन्स प्रलंबित',
                                    Cleared: 'चेक क्लिअर झाला',
                                    Bounced: 'चेक बाऊन्स झाला'
                                }[receipt.paymentStatus] || 'प्रलंबित'}
                            </span>
                        </div>
                    )}

                    <div className="py-3 flex items-baseline">
                        <span className="w-40 font-semibold text-gray-700 shrink-0">
                            देणगी रक्कम
                        </span>

                        <span className="font-extrabold text-xl text-[#C8430E]">
                            : ₹ {Number.isFinite(numericAmount)
                                ? numericAmount.toLocaleString('en-IN')
                                : receipt.amount}/-

                            <span className="text-sm font-normal text-gray-700">
                                {' '}(अक्षरी : {amountInWords})
                            </span>
                        </span>
                    </div>
                </div>

                {/* Footer & Signature */}
                <div className="mt-6 pt-4 border-t border-orange-200 flex items-end justify-between">
                    <p className="text-[#8B1E1E] font-bold text-base">
                        ❦ देणगीबद्दल मनःपूर्वक धन्यवाद ! ❦
                    </p>

                    <div className="text-center">
                        <div className="w-36 border-b border-gray-500 mb-1" />
                        <span className="text-sm font-semibold text-gray-700">
                            अधिकृत स्वाक्षरी
                        </span>
                    </div>
                </div>

            </div>
        </div>
    );
}
