const ArticleService = require("../service/articleService.js");
const articleService = new ArticleService();
const { successResponse, errorResponse } = require("../utils/responseHandler");

class ArticleController {
  async createArticle(req, res) {
    try {
      const { title, content, status } = req.body;

      // ✅ allow model default when no file
      const imageUrl = req.file
        ? `/uploads/${req.file.filename}`
        : undefined;

      const result = await articleService.createArticle({
        title,
        content,
        status,
        imageUrl,
        authorId: req.user._id || req.user.id,
      });

      return successResponse(res, {
        message: "Article created",
        statusCode: 201,
        data: result,
      });
    } catch (err) {
      console.error(err);
      return errorResponse(res, {
        message: "Failed to create article",
        statusCode: 500,
        data: err.message,
      });
    }
  }

  async allArticles(req, res) {
    try {
      const { page = 1, limit = 10, search = "", status, authorId } = req.query;
      const user = req.user;
      //console.log("user check:>>>",user)

      
      const filters = {
        page: Number(page),
        limit: Number(limit),
        search: String(search || ""),
        status: "published"
      };

      if (status === "draft") {
        filters.status = "draft";
        filters.authorId = String(user._id || user.id);
      } else {
        if (user?.role === "admin" && authorId) {
          filters.authorId = authorId;
        }
      }

      const data = await articleService.allArticles(filters);

      return successResponse(res, {
        message: "Articles fetched successfully",
        statusCode: 200,
        // data:{
        //   items:data.items,
        //   total:data.total
        // }
        data:data
      });
    } catch (err) {
      return errorResponse(res, {
        message: "Failed to fetch articles",
        statusCode: 500,
        data: err.message,
      });
    }
  }

    async getArticleById(req, res) {
    try {
      const { id } = req.params;
      const article = await articleService.getArticleById({ id });

      if (!article) {
        return errorResponse(res, {
          message: "Article not found",
          statusCode: 404,
        });
      }

      const isDraft = article.status === "draft";
      const isOwner =
        String(article.authorId?._id || article.authorId) ===
        String(req.user._id || req.user.id);
      const isAdmin = req.user.role === "admin";

      if (isDraft && !isOwner && !isAdmin) {
        return errorResponse(res, {
          message: "You don't have permission to view this draft",
          statusCode: 403,
        });
      }

      return successResponse(res, {
        message: "Article fetched",
        statusCode: 200,
        data: article,
      });
    } catch (err) {
      return errorResponse(res, {
        message: "Failed to fetch article",
        statusCode: 500,
        data: err.message,
      });
    }
  }

  
  async updateArticle(req, res) {
  try {
    // DEBUG: See what backend receives
    console.log("=== BACKEND RECEIVED ===");
    console.log("req.body:", req.body);
    console.log("req.file:", req.file);
    
    const { id } = req.params;
    const { title, content, status, imageAction } = req.body;

    console.log('>>>>',imageAction)

    // Build update payload
    const updatePayload = {
      title,
      content,
    };

    // Only update status if provided
    if (status !== undefined) {
      updatePayload.status = status;
    }

    // LOGIC:
    // 1. If new file uploaded (req.file exists) -> use new file
    // 2. If imageAction = "set-default" and no file -> set default image
    // 3. Otherwise -> don't touch imageUrl (keep existing)

    if (req.file) {
      // New image uploaded
      console.log("✅ New image uploaded:", req.file.filename);
      updatePayload.imageUrl = `/uploads/${req.file.filename}`;
    } else if (imageAction === "set-default") {
      // Image was removed, set default
      console.log("✅ Setting default image");
      updatePayload.imageUrl = "/article-default.png";
    }
    // Else: don't include imageUrl in update (keeps existing value)

    console.log("💾 Update payload:", updatePayload);

    const updated = await articleService.updateArticle({
      id,
      data: updatePayload,
      requester: req.user,
    });

    if (!updated) {
      return errorResponse(res, {
        message: "Not found or not authorized to update",
        statusCode: 403,
      });
    }

    console.log("✅ Article updated, imageUrl:", updated.imageUrl);

    return successResponse(res, {
      message: "Article updated",
      statusCode: 200,
      data: updated,
    });
  } catch (err) {
    console.error("❌ Update error:", err);
    return errorResponse(res, {
      message: "Failed to update article",
      statusCode: 500,
      data: err.message,
    });
  }
}

  async deleteArticle(req, res) {
    try {
      const { id } = req.params;

      const deleted = await articleService.softDeleteArticle({
        id,
        requester: req.user,
      });

      if (!deleted) {
        return errorResponse(res, {
          message: "Not found or not authorized to delete",
          statusCode: 403,
        });
      }

      return successResponse(res, {
        message: "Article deleted (soft)",
        statusCode: 200,
        data: { id: deleted._id, isDeleted: deleted.isDeleted, deletedAt: deleted.deletedAt },
      });
    } catch (err) {
      return errorResponse(res, {
        message: "Failed to delete article",
        statusCode: 500,
        data: err.message,
      });
    }
  }
}

module.exports = ArticleController;
