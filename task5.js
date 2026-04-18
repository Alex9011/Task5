function asyncMapCallback(array, callback, done) {
  var out = [];
  var i = 0;

  function next() {
    if (i >= array.length) {
      done(null, out);
      return;
    }

    var index = i;
    i += 1;

    callback(array[index], function (err, value) {
      if (err) {
        done(err);
        return;
      }

      out[index] = value;
      next();
    }, index, array);
  }

  next();
}

var nums = [1, 2, 3];

console.log("callback demo start");
asyncMapCallback(
  nums,
  function (n, cb) {
    setTimeout(function () {
      cb(null, n * 2);
    }, 200);
  },
  function (err, result) {
    if (err) {
      console.log("callback demo error:", err.message);
      return;
    }
    console.log("callback demo result:", result);
  }
);
