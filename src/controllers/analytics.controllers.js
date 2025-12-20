import { User } from "../models/user.models.js";
import { Order } from "../models/orders.models.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/api-response.js";

//testing the fetch user operations using indexing so as to undersatnd the difference between COLLSCAN and IXSCAN
const find_user = asyncHandler(async (req, res) => {
  const { name, email } = req.body;

  //{No indexing used} : COLLSCAN
  /*const user = await User.find({name}).explain("executionStats")*/

  //{Index used : name_1} : IXSCAN
  /*const user = await User.find({name}).explain("executionStats")*/

  //{index used : email_1_name_1} : COLLSCAN(indexing is not proper)
  /*const user = await User.find({name}).explain("executionStats")*/

  //{created index was name_1_email_1} : Covered query
  /*const info = await User.findOne({ name })
    .select({ name: 1, email: 1, _id: 0 }) //we have to write this syntax of select because Covered queries do NOT work with exclusion projections .Only inclusion projections can be covered
    .explain("executionStats");

  res.status(200).json(new ApiResponse(200, info, "user fetched successfully"));*/
});

//Module 1: Dashboard Metrics(Compute global metrics for admin dashboards)
const analysisOverview = asyncHandler(async (req, res) => {
  const [orderStats] = await Order.aggregate([
    {
      $group: {
        _id: null,
        totalOrders: {
          $sum: 1,
        },
        totalRevenue: {
          $sum: "$amount",
        },
        averageOrderValue: {
          $avg: "$amount",
        },
      },
    },
    {
      $project: {
        totalOrders: 1,
        totalRevenue: 1,
        averageOrderValue: 1,
        _id: 0,
      },
    },
  ]);

  const [userStats] = await User.aggregate([
    {
      $group: {
        _id: null,
        totalUsers: {
          $sum: 1,
        },
      },
    },
    {
      $project: {
        _id: 0,
        totalUsers: 1,
      },
    },
  ]);

  const result = { ...orderStats, totalUsers: userStats.totalUsers };

  res
    .status(200)
    .json(new ApiResponse(200, result, "Dashboard Metrics generated"));
});

//Module 2: Monthly Trends(Show monthly orders and revenue trends)
const analysisMonthlyTrends = asyncHandler(async (req, res) => {
  const monthlyTrend = await Order.aggregate([
    {
      $group: {
        _id: { $month: "$createdAt" },
        ordersPlaced: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        month: "$_id", // Renames _id to month in one step
        ordersPlaced: 1,
      },
    },
    {
      $sort: { month: 1 },
    },
  ]);

  // console.log(monthlyTrend);

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        monthlyTrend,
        "Monthly orders statiscs generated successfully"
      )
    );
});

//Module 3: Top Users by Spending(Identify top customers by spending.)
const userFilter = asyncHandler(async (req, res) => {
  const topUsers = await Order.aggregate([
    {
      $match: {
        status: "delivered",
      },
    },
    {
      //reduce document payload early
      $project: {
        userId: 1,
        amount: 1,
      },
    },
    {
      $group: {
        _id: "$userId",
        totalSpent: {
          $sum: "$amount",
        },
      },
    },
    {
      $sort: {
        totalSpent: -1,
      },
    },
    { $limit: 3 },
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "user",
      },
    },
    {
      $unwind: {
        path: "$user",
      },
    },
    {
      $project: {
        _id: 0,
        totalSpent: 1,
        name: "$user.name",
      },
    },
  ]);

  res
    .status(200)
    .json(
      new ApiResponse(200, topUsers, "Top active users fetched successfully")
    );
});

export { analysisOverview, analysisMonthlyTrends, userFilter, find_user };
