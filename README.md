# অনুরণন — ওয়েবসাইট

বিজ্ঞান, দর্শন আর ভাবনার অনুরণন। ওয়েবসাইটটি Eleventy দিয়ে তৈরি এবং GitHub Pages-এ প্রকাশিত হয়।

## কীভাবে live হয়

`main` branch-এ কোনো পরিবর্তন এলেই `.github/workflows/pages.yml` নিজে নিজে:

1. `npm ci` দিয়ে dependency বসায়,
2. `npx eleventy --pathprefix=/` দিয়ে সাইট build করে,
3. GitHub Pages-এ deploy করে।

নতুন ঠিকানা: `https://onuronondu.github.io/`

## লেখা ও আপডেট দেওয়া

আগের মতোই ব্যক্তিগত dashboard ফাইল (`onuronon-dashboard.html`, এই repository-তে নেই) থেকে লেখা/আপডেট publish করুন। Publish করলে GitHub-এ commit হবে, আর GitHub Pages নিজে নিজে সাইট update করে দেবে (সাধারণত ১–২ মিনিট)।

## যুক্ত হোন

যুক্ত হওয়ার ফর্ম এখন সাইটের ভেতরেই আছে এবং Formspree দিয়ে ইমেইলে আসে। চালু করার নিয়ম `FORMSPREE-SETUP.md` ফাইলে দেওয়া আছে।

## ফোল্ডার পরিচিতি

- `src/posts/` — সব লেখা (প্রতিটি একটি Markdown ফাইল)
- `src/updates/` — সব আপডেট
- `src/images/` — লোগো, পোস্টার ও upload করা ছবি
- `src/index.njk` — হোম পেজ
- `.github/workflows/pages.yml` — GitHub Pages deploy-এর নিয়ম

## মন্তব্য

প্রতিটি লেখার নিচে মন্তব্যের জায়গা আছে। চালু করার নিয়ম `COMMENTS-SETUP.md` ফাইলে দেওয়া আছে।
