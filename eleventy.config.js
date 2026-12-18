const BN_DIGITS = { "0": "০", "1": "১", "2": "২", "3": "৩", "4": "৪", "5": "৫", "6": "৬", "7": "৭", "8": "৮", "9": "৯" };
const BN_MONTHS = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
const toBn = (s) => String(s).replace(/[0-9]/g, (d) => BN_DIGITS[d]);

module.exports = async function (eleventyConfig) {
  const { EleventyHtmlBasePlugin } = await import("@11ty/eleventy");
  eleventyConfig.addPlugin(EleventyHtmlBasePlugin);
  eleventyConfig.addPassthroughCopy({ "src/images": "images" });
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });

  const published = (items) =>
    items.filter((item) => !item.data.draft).sort((a, b) => b.date - a.date);
  eleventyConfig.addCollection("posts", (api) => published(api.getFilteredByTag("posts")));
  eleventyConfig.addCollection("updates", (api) => published(api.getFilteredByTag("updates")));
  eleventyConfig.addFilter("banglaDate", (date) => {
    const d = new Date(date);
    return `${toBn(d.getUTCDate())} ${BN_MONTHS[d.getUTCMonth()]} ${toBn(d.getUTCFullYear())}`;
  });
  eleventyConfig.addFilter("readingTime", (content) => {
    const text = String(content || "").replace(/<[^>]*>/g, " ").replace(/&[a-z]+;/g, " ");
    const words = text.split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(1, Math.ceil(words / 170));
    return `পড়তে প্রায় ${toBn(minutes)} মিনিট`;
  });
  eleventyConfig.addFilter("isoDate", (date) => new Date(date).toISOString().slice(0, 10));
  eleventyConfig.addFilter("topicSlug", (topic) =>
    ({ "বিজ্ঞান": "science", "দর্শন": "philosophy", "ইতিহাস": "history", "ভাবনা ও ধারণা": "ideas" })[topic] || "ideas");
  eleventyConfig.addFilter("topicTagClass", (topic) =>
    ({ "ইতিহাস": "tag-hist", "দর্শন": "tag-phil" })[topic] || "tag-phil");

  return { dir: { input: "src", output: "_site", includes: "_includes" } };
};
