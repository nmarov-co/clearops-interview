# BUG-002: Parts search fails or shows the wrong parts

**Reported by:** a dealer planner, via support
**Where:** Parts page, search box
**Severity:** high (planners cannot rely on the search)

## What the planner reported

1. "I searched for a part number with an apostrophe in it and the list never came back. The page showed an error."
2. "Sometimes I type a search and the table shows parts that do not match what is in the box. Retyping fixes it. It happens
   more when the connection is slow."

## Steps to reproduce

1. Open the Parts page.
2. Type a search term that contains an apostrophe, for example `a'`.
3. Type a normal search term quickly, for example `bearing`, on a slow connection.

## Expected

The list shows the parts that match what is in the search box, and a search never produces an error.

## Actual

1. The request fails and the page shows an error.
2. The table can show the result of an earlier search term.

## What to do

1. Reproduce each report by running something (a request, a test, the UI). Do not stop at reading the code.
2. Find the cause. The reporter may not have described every symptom, so say if you find something else that is wrong
   nearby.
3. Fix each confirmed cause with a test that fails before the fix and passes after it.
4. Write down what you found: what is wrong, where, how you found out and how you fixed it. Also say what you checked and
   found correct.

## Definition of Done

- Every fix comes with a test that fails without it.
- `./scripts/check.sh` passes.
- The findings are written down (in your message or in a file of your choice).
