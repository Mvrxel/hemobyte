const failed = Promise.reject("initial");
// A later job in the same turn can still handle the rejection.
Promise.resolve().then(() => {
  failed.catch(reason => {
    print("caught " + reason);
    throw new RangeError("handler");
  }).then(() => print("unexpected success"))
    .catch(error => {
      print(error.name + ": " + error.message);
      return 7;
    })
    .then(value => print("recovered " + value));
});
Promise.resolve().then(() => print("peer"));
