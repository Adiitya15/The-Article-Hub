const Article = require("../models/article");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const mongoose = require('mongoose');

class ArticleService {
  
  async createArticle({ title, content, status, imageUrl, authorId }) {
    return await Article.create({
      title,
      content,
      status: status || "draft",
      imageUrl, // undefined → model default applies
      authorId,
    });
  
}

  async allArticles({ page = 1, limit = 10, search = "", status, authorId }) {
    
    const query = {isDeleted: false,};

    if (status) query.status = status;

    if (authorId) query.authorId = new mongoose.Types.ObjectId(authorId);

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const result = await Article.aggregate([
    {$match:query},
    {
    $lookup: {
      from: "users",
      let: { localVar: "$authorId" },
      pipeline: [
        {
          $match: {
            $expr: {
              $eq: ["$_id", "$$localVar"]
            }
          }
        },
        {
          $project: {
            firstName: 1,
            lastName: 1,
            _id: 1
          }
        }
      ],
      as: "author"
    }
  },
  {
    $unwind: {
      path: "$author",
      preserveNullAndEmptyArrays: true
    }},
    {$sort:{createdAt:-1}},

   {
      $facet: {
        items: [
          { $skip: skip },
          { $limit: limit }
        ],
        total: [
          { $count: "count" }
        ]
      }
    }
  ]);

  return {
    items: result[0].items,
    total: result[0].total[0]?.count || 0
  };
} 
  
  async getArticleById({ id }) {
    return Article.findOne({ _id: id, isDeleted: false })
      .populate("authorId", "firstName email role")
      .lean();
  }

 async updateArticle({ id, data, requester }) {
  const baseFilter = { _id: id, isDeleted: false };

  if (requester.role !== "admin") {
    baseFilter.authorId = requester._id || requester.id;
  }

  // The data object already contains imageUrl from the controller
  const update = { ...data };

  console.log("🔧 Service updating article with:", update);

  const updated = await Article.findOneAndUpdate(
    baseFilter,
    update,
    { new: true }
  ).populate("authorId", "firstName email role");

  console.log("✅ Service updated article, imageUrl:", updated?.imageUrl);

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
