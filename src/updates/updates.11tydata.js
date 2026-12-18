module.exports = {
  layout: "update.njk",
  tags: ["updates"],
  eleventyComputed: {
    permalink: (data) => (data.draft ? false : `/updates/${data.page.fileSlug}/`),
  },
};
