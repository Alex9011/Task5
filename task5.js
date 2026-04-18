function asyncMapCallback(array, callback, done, signal) {
  var out = [];
  var i = 0;
  var ended = false;
  var onAbort = null;

  function finish(err, result) {
    if (ended) {
      return;
    }
    ended = true;
    if (signal && onAbort) {
      signal.removeEventListener("abort", onAbort);
    }
    done(err, result);
  }

  function next() {
    if (ended) {
      return;
    }

    if (signal && signal.aborted) {
      finish(new Error("Cancelled"));
      return;
    }

    if (i >= array.length) {
      finish(null, out);
      return;
    }

    var index = i;
    i += 1;

    try {
      callback(array[index], function (err, value) {
        if (ended) {
          return;
        }

        if (err) {
          finish(err);
          return;
        }

        if (signal && signal.aborted) {
          finish(new Error("Cancelled"));
          return;
        }

        out[index] = value;
        next();
      }, index, array);
    } catch (e) {
      finish(e);
    }
  }

  if (signal) {
    onAbort = function () {
      finish(new Error("Cancelled"));
    };
    signal.addEventListener("abort", onAbort);
  }

  next();
}

function asyncMapPromise(array, callback, signal) {
  return new Promise(function (resolve, reject) {
    var out = [];
    var i = 0;
    var ended = false;
    var onAbort = null;

    function finish(err, result) {
      if (ended) {
        return;
      }
      ended = true;
      if (signal && onAbort) {
        signal.removeEventListener("abort", onAbort);
      }
      if (err) {
        reject(err);
      } else {
        resolve(result);
      }
    }

    function next() {
      if (ended) {
        return;
      }

      if (signal && signal.aborted) {
        finish(new Error("Cancelled"));
        return;
      }

      if (i >= array.length) {
        finish(null, out);
        return;
      }

      var index = i;
      i += 1;

      var p;
      try {
        p = Promise.resolve(callback(array[index], index, array));
      } catch (e) {
        finish(e);
        return;
      }

      p.then(function (value) {
        if (ended) {
          return;
        }

        if (signal && signal.aborted) {
          finish(new Error("Cancelled"));
          return;
        }

        out[index] = value;
        next();
      }).catch(function (err) {
        finish(err);
      });
    }

    if (signal) {
      onAbort = function () {
        finish(new Error("Cancelled"));
      };
      signal.addEventListener("abort", onAbort);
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

async function runAwaitDemo() {
  console.log("promise await demo start");
  try {
    var result = await asyncMapPromise(nums, function (n) {
      return new Promise(function (resolve) {
        setTimeout(function () {
          resolve(n * n);
        }, 200);
      });
    });
    console.log("promise await demo result:", result);
  } catch (err) {
    console.log("promise await demo error:", err.message);
  }
}

runAwaitDemo();

var controller = new AbortController();
console.log("cancellation demo start");
asyncMapPromise(
  [1, 2, 3, 4],
  function (n) {
    return new Promise(function (resolve) {
      setTimeout(function () {
        resolve(n * 10);
      }, 300);
    });
  },
  controller.signal
)
  .then(function (result) {
    console.log("cancellation demo result:", result);
  })
  .catch(function (err) {
    console.log("cancellation demo error:", err.message);
  });

setTimeout(function () {
  controller.abort();
}, 550);
