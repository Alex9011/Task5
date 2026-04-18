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

function asyncMapPromise(array, callback) {
  return new Promise(function (resolve, reject) {
    var out = [];
    var i = 0;

    function next() {
      if (i >= array.length) {
        resolve(out);
        return;
      }

      var index = i;
      i += 1;

      Promise.resolve(callback(array[index], index, array))
        .then(function (value) {
          out[index] = value;
          next();
        })
        .catch(function (err) {
          reject(err);
        });
    }

    next();
  });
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

console.log("promise then demo start");
asyncMapPromise(nums, function (n) {
  return new Promise(function (resolve) {
    setTimeout(function () {
      resolve(n + 5);
    }, 200);
  });
})
  .then(function (result) {
    console.log("promise then demo result:", result);
  })
  .catch(function (err) {
    console.log("promise then demo error:", err.message);
  });
