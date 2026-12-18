# মন্তব্য চালু করা (giscus)

ওয়েবসাইটে মন্তব্যের জায়গা তৈরি আছে। চালু করতে একবারের setup লাগবে। মন্তব্য জমা হবে GitHub Discussions-এ, পাঠক GitHub account দিয়ে মন্তব্য করবেন। আলাদা backend লাগবে না।

## ধাপ

1. GitHub-এ `onuronondu/onuronondu.github.io` repository খুলুন। Repository-টি **public** হতে হবে।
2. **Settings → General → Features** অংশে **Discussions** চালু করুন।
3. [giscus app](https://github.com/apps/giscus) install করে এই repository-তে access দিন।
4. [giscus.app](https://giscus.app) খুলুন, repository-র নাম `onuronondu/onuronondu.github.io` দিন।
5. Page ↔ Discussion mapping-এ **pathname** বেছে নিন। Category হিসেবে **General** (বা পছন্দের category) নিন।
6. পেজের নিচে তৈরি হওয়া code থেকে `data-repo-id` আর `data-category-id` মান দুটো কপি করুন।
7. এই repository-র `src/_data/comments.json` ফাইলে বসান:

```json
{
  "repo": "onuronondu/onuronondu.github.io",
  "repoId": "এখানে data-repo-id",
  "category": "General",
  "categoryId": "এখানে data-category-id"
}
```

8. ফাইলটি commit করুন। GitHub Pages নিজে নিজে সাইট update করবে (সাধারণত ১–২ মিনিট)। তারপর প্রতিটি লেখার নিচে মন্তব্যের box দেখা যাবে।

মানগুলো না বসানো পর্যন্ত লেখার নিচে "মন্তব্য শীঘ্রই চালু হবে।" দেখাবে।

## মন্তব্য সামলানো

সব মন্তব্য repository-র **Discussions** tab-এ থাকবে। সেখান থেকে অপ্রয়োজনীয় মন্তব্য মুছে ফেলা বা লুকানো যাবে।
