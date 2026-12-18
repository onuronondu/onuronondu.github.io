# যুক্ত হওয়ার ফর্ম চালু করা (Formspree)

ওয়েবসাইটের “যুক্ত হোন” অংশে এখন সাইটের ভেতরেই ফর্ম আছে (নাম, প্রতিষ্ঠান, WhatsApp নম্বর, ইমেইল, কার্যক্রম, মন্তব্য)। Google Form-এ আর যেতে হয় না। ফর্মের তথ্য ইমেইলে পেতে Formspree-তে একবারের setup লাগবে। Setup না করা পর্যন্ত ফর্ম জমা দিলে পাঠকের ইমেইল অ্যাপ খুলে `onuronondu.bd@gmail.com`-এ পাঠানোর জন্য তৈরি ইমেইল আসবে, তাই এখনই ব্যবহার করা যায়।

## Formspree বসানো (৫ মিনিট)

1. [formspree.io](https://formspree.io)-তে যান এবং `onuronondu.bd@gmail.com` দিয়ে Sign up করুন (Google দিয়ে login করলেও হবে)।
2. Dashboard-এ **New Form** চাপুন, নাম দিন: **Onuronon Join**, আর ইমেইল হিসেবে `onuronondu.bd@gmail.com` রাখুন।
3. Form তৈরি হলে একটা endpoint পাবেন, দেখতে এমন: `https://formspree.io/f/xxxxxxxx`। ওটা copy করুন।
4. GitHub-এ এই repository-তে `src/_data/joinform.json` ফাইলটি খুলুন, ✏️ (Edit) চাপুন, আর `YOUR_FORM_ID`-এর জায়গায় আপনার endpoint-এর শেষ অংশটা বসান। যেমন:

   ```json
   {
     "endpoint": "https://formspree.io/f/xxxxxxxx"
   }
   ```

5. **Commit changes** চাপুন। ১–২ মিনিটে সাইট update হয়ে যাবে, তারপর ফর্ম জমা দিলে তথ্য সরাসরি `onuronondu.bd@gmail.com`-এ ইমেইল হয়ে আসবে, আর Formspree dashboard-এও জমা থাকবে।
6. নিজে একবার ফর্মটা পূরণ করে test করুন। প্রথম submission-এর সময় Formspree ইমেইলে একটা confirmation পাঠাতে পারে, সেটা confirm করে নিন।

## খেয়াল রাখুন

- Formspree-র free plan-এ মাসে সীমিত সংখ্যক submission পাওয়া যায়, যুক্ত হওয়ার ফর্মের জন্য সেটাই যথেষ্ট হওয়ার কথা।
- Spam আটকাতে ফর্মে লুকানো honeypot field দেওয়া আছে।
- Endpoint বদলাতে চাইলে শুধু `src/_data/joinform.json` বদলালেই হবে, আর কোথাও হাত দিতে হবে না।
