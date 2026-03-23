export class QueryHelper {
  constructor(query, queryStr) {
    this.query = query; // Mongoose query object
    this.queryStr = queryStr; // req.query object
  }

  filter() {
    const queryObj = { ...this.queryStr };
    const excludedFields = ['page', 'sort', 'limit', 'fields', 'search'];
    excludedFields.forEach((el) => delete queryObj[el]);

    // 1) Advanced filtering (gte, gt, lte, lt)
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt|ne)\b/g, (match) => `$${match}`);

    this.query = this.query.find(JSON.parse(queryStr));

    // 2) Smart Search (if search param exists)
    if (this.queryStr.search) {
      const searchRegex = new RegExp(this.queryStr.search, 'i');
      this.query = this.query.find({
        $or: [
          { full_name: searchRegex },
          { phone: searchRegex },
          { email: searchRegex },
          { company_name: searchRegex }
        ]
      });
    }

    return this;
  }

  sort() {
    if (this.queryStr.sort) {
      const sortBy = this.queryStr.sort.split(',').join(' ');
      this.query = this.query.sort(sortBy);
    } else {
      this.query = this.query.sort('-createdAt');
    }
    return this;
  }

  limitFields() {
    if (this.queryStr.fields) {
      const fields = this.queryStr.fields.split(',').join(' ');
      this.query = this.query.select(fields);
    } else {
      this.query = this.query.select('-__v');
    }
    return this;
  }

  paginate() {
    const page = this.queryStr.page * 1 || 1;
    const limit = this.queryStr.limit * 1 || 20;
    const skip = (page - 1) * limit;

    this.query = this.query.skip(skip).limit(limit);

    return this;
  }
}
