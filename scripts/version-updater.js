const REGEX = /APP_VERSION\s*=\s*"([^"]+)"/;

module.exports.readVersion = function (contents) {
  const m = contents.match(REGEX);
  return m ? m[1] : undefined;
};

module.exports.writeVersion = function (contents, version) {
  return contents.replace(REGEX, `APP_VERSION = "${version}"`);
};
