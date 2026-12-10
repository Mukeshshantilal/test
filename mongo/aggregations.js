// Blog platform — MongoDB aggregation pipelines against `posts`

// ---------------------------------------------------------------------------
// Pipeline 1: Top 10 tags by published-post count
// ---------------------------------------------------------------------------
db.posts.aggregate([
  { $match: { status: 'published' } },
  { $unwind: '$tags' },
  {
    $group: {
      _id: '$tags',
      postCount: { $sum: 1 },
    },
  },
  { $sort: { postCount: -1 } },
  { $limit: 10 },
  {
    $project: {
      _id: 0,
      tag: '$_id',
      postCount: 1,
    },
  },
])

// ---------------------------------------------------------------------------
// Pipeline 2: Authors whose published posts average like-to-view ratio > 0.05
// ---------------------------------------------------------------------------
db.posts.aggregate([
  { $match: { status: 'published', views: { $gt: 0 } } },
  {
    $group: {
      _id: '$authorId',
      avgLikeToViewRatio: {
        $avg: { $divide: ['$likes', '$views'] },
      },
      postCount: { $sum: 1 },
    },
  },
  { $match: { avgLikeToViewRatio: { $gt: 0.05 } } },
  {
    $project: {
      _id: 0,
      authorId: '$_id',
      avgLikeToViewRatio: 1,
      postCount: 1,
    },
  },
])

// ---------------------------------------------------------------------------
// Pipeline 3: Total views per month for published posts (last 6 months)
// ---------------------------------------------------------------------------
db.posts.aggregate([
  {
    $match: {
      status: 'published',
      $expr: {
        $gte: [
          '$createdAt',
          {
            $dateSubtract: {
              startDate: '$$NOW',
              unit: 'month',
              amount: 6,
            },
          },
        ],
      },
    },
  },
  {
    $group: {
      _id: {
        year: { $year: '$createdAt' },
        month: { $month: '$createdAt' },
      },
      totalViews: { $sum: '$views' },
    },
  },
  { $sort: { '_id.year': 1, '_id.month': 1 } },
  {
    $project: {
      _id: 0,
      year: '$_id.year',
      month: '$_id.month',
      totalViews: 1,
    },
  },
])
