const Article = require("../models/article");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

class ArticleService {
  async createArticle({ title, content, status, imageUrl, authorId }) {
    const result = await Article.create({
      title,
      content,
      status: status || "draft",
      imageUrl: imageUrl || null,
      authorId: authorId,
    });
    return result;
  }

  async allArticles({ page = 1, limit = 10, search = "", status, authorId }) {
    const query = {};

    if (status) query.status = status;

    if (authorId) query.authorId = authorId;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Article.find(query)
        .populate("authorId","firstName lastName")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Article.countDocuments(query),
    ]);
    return {
      items,
      total,
    };
  }
  
  async getArticleById({ id }) {
    return Article.findOne({ _id: id, isDeleted: false })
      .populate("authorId", "firstName email role")
      .lean();
  }

  async updateArticle({ id, data, requester, imageUrl }) {
    const baseFilter = { _id: id, isDeleted: false };
    if (requester.role !== "admin") {
      baseFilter.authorId = requester._id || requester.id;
    }

    const update = {};
    if (data.title !== undefined) update.title = data.title;
    if (data.content !== undefined) update.content = data.content;
    if (data.status !== undefined) update.status = data.status; // 'draft' | 'published'
    if (imageUrl !== undefined) update.imageUrl = imageUrl;

    const updated = await Article.findOneAndUpdate(baseFilter, update, {
      new: true,
    }).populate("authorId", "firstName email role");

    return updated; 
  }

  async softDeleteArticle({ id, requester }) {
    const baseFilter = { _id: id, isDeleted: false };
    if (requester.role !== "admin") {
      baseFilter.authorId = requester._id || requester.id;
    }

    return Article.findOneAndUpdate(
      baseFilter,
      { isDeleted: true, deletedAt: new Date() },
      { new: true }
    );
  }
}

module.exports = ArticleService;
