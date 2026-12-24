for (const s of [
    "Jan 1 2000", "Sat Jan 1 2000 00:00:00 GMT+0200", "01-Jan-70 00:30 +00:30",
    "Thursday, January 1, 1970 1:02:03.456789 GMT+1", "1970/1/1 12:00 AM PST",
    "1/1/1970, 12:00:00 PM", "1970 Jan 1 1:00 pm CEST", "Dec 31 1969 24:00",
    "Wed Dec 31 1969 23:00:00 GMT−0100 (offset (west))", "Jan 1 49", "Jan 1 50",
    "1 Jan 0049", "1 Jan 0000", "1 Jan -0000", "1 Jan -0001", "Jan 1 1970 (open",
    "1 Jan 1970 00:00 GMT+24:00", "1 Jan 1970 00:00 GMT-01:60", "1 Jan 1970 23:59:60",
    "1 Jan 1970 24:00:00.001", "13/1/1970", "Jan 1 1970 00:00 GMT extra"
]) print(s, Date.parse(s), +new Date(s));
