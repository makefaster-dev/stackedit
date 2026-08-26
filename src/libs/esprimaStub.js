// The YAML library only needs its script parser for the unsafe
// `!!js/function` type, which safeLoad/safeDump never use. Aliasing the
// parser to this stub keeps it out of the entry bundle.
export default {};
