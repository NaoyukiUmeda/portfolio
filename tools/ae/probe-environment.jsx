(function () {
    var root = new File($.fileName).parent.parent.parent;
    var report = new File(root.fsName + '/artifacts/ae-environment.json');
    var names = [];
    for (var i = 0; i < app.effects.length; i++) {
        var effect = app.effects[i];
        if (/Blur|Glow|Turbulent|Noise|Tint|Levels|Transform/i.test(effect.matchName)) {
            names.push(effect.matchName);
        }
    }
    var content = '{"version":"' + app.version + '","hasProject":' + (app.project && app.project.numItems > 0 ? 'true' : 'false') + ',"effects":["' + names.join('","') + '"]}';
    if (report.open('w')) { report.write(content); report.close(); }
})();
