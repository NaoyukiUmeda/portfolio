(function () {
    // 現在開いているプロジェクトを変更せず、新しい専用プロジェクトを作成します。
    if (app.project && app.project.numItems > 0) {
        alert('保存済みの新規プロジェクトを開いてから、このスクリプトを実行してください。現在の作業は変更していません。');
        return;
    }
    var root = new File($.fileName).parent.parent.parent;
    var source = new Folder(root.fsName + '/assets/card/ae/source');
    var destination = new Folder(root.fsName + '/artifacts/ae-render');
    destination.create();
    var projectFile = new File(root.fsName + '/assets/card/ae/naoyuki-showreel.aep');
    var names = ['night-sky', 'live', 'business-walk', 'lab-colors', 'family-smile', 'sky'];
    var footage = [];
    var duration = 18;
    var fps = 24;
    var blue = [0.14, 0.36, 1.0];
    app.beginUndoGroup('Naoyuki personal showreel');
    try {
        if (!app.project) app.newProject();
        app.project.bitsPerChannel = 16;
        for (var i = 0; i < names.length; i++) {
            var file = new File(source.fsName + '/' + names[i] + '.jpg');
            if (!file.exists) throw new Error('素材が見つかりません: ' + file.fsName);
            footage.push(app.project.importFile(new ImportOptions(file)));
        }

        function animate(property, times, values) {
            for (var k = 0; k < times.length; k++) property.setValueAtTime(times[k], values[k]);
            for (var j = 1; j <= property.numKeys; j++) {
                property.setInterpolationTypeAtKey(j, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.BEZIER);
            }
        }

        function maskRectangle(layer, left, top, right, bottom) {
            var mask = layer.property('ADBE Mask Parade').addProperty('ADBE Mask Atom');
            var shape = new Shape();
            shape.vertices = [[left, top], [right, top], [right, bottom], [left, bottom]];
            shape.inTangents = [[0,0],[0,0],[0,0],[0,0]];
            shape.outTangents = [[0,0],[0,0],[0,0],[0,0]];
            shape.closed = true;
            mask.property('ADBE Mask Shape').setValue(shape);
            return mask;
        }

        function blurEntrance(layer, start) {
            try {
                var effect = layer.property('ADBE Effect Parade').addProperty('ADBE Gaussian Blur 2');
                animate(effect.property(1), [start, start + 0.42], [13, 0]);
            } catch (error) {
                // ブラーが利用できない環境でも、マスクとモーションは維持します。
            }
        }

        function createComposition(label, width, height) {
            var comp = app.project.items.addComp(label, width, height, 1, duration, fps);
            comp.bgColor = [0.035, 0.055, 0.085];
            comp.motionBlur = true;
            comp.shutterAngle = 220;
            var sources = app.project.items.addFolder(label + '_SHOTS');
            for (var index = 0; index < footage.length; index++) {
                var shot = app.project.items.addComp(label + '_0' + (index + 1) + '_' + names[index], width, height, 1, duration, fps);
                shot.parentFolder = sources;
                shot.motionBlur = true;
                var image = shot.layers.add(footage[index]);
                image.name = 'REPLACE_FOOTAGE_' + names[index];
                image.motionBlur = true;
                var cover = Math.max(width / footage[index].width, height / footage[index].height) * 100;
                var begin = index * 3;
                var finish = Math.min(begin + 3.65, duration);
                var direction = index % 2 === 0 ? 1 : -1;
                animate(image.property('ADBE Transform Group').property('ADBE Scale'), [begin, finish], [[cover * 1.12, cover * 1.12], [cover * 1.035, cover * 1.035]]);
                animate(image.property('ADBE Transform Group').property('ADBE Position'), [begin, finish], [[width / 2 - direction * width * 0.025, height / 2 + height * 0.015], [width / 2 + direction * width * 0.025, height / 2 - height * 0.015]]);
                var layer = comp.layers.add(shot);
                layer.inPoint = begin;
                layer.outPoint = finish;
                if (index > 0) {
                    animate(layer.property('ADBE Transform Group').property('ADBE Opacity'), [begin, begin + 0.55], [0, 100]);
                    blurEntrance(layer, begin);
                    var transition = layer.duplicate();
                    transition.name = 'SPLIT_REVEAL_' + index;
                    transition.inPoint = begin;
                    transition.outPoint = begin + 0.65;
                    var wipe = maskRectangle(transition, 0, 0, width, height);
                    var firstShape = new Shape();
                    firstShape.vertices = [[0,0],[0,0],[0,height],[0,height]];
                    firstShape.inTangents = [[0,0],[0,0],[0,0],[0,0]];
                    firstShape.outTangents = [[0,0],[0,0],[0,0],[0,0]];
                    firstShape.closed = true;
                    var lastShape = wipe.property('ADBE Mask Shape').value;
                    animate(wipe.property('ADBE Mask Shape'), [begin, begin + 0.6], [firstShape, lastShape]);
                    animate(transition.property('ADBE Transform Group').property('ADBE Position'), [begin, begin + 0.6], [[width * 0.58, height / 2], [width / 2, height / 2]]);
                }
            }
            // 終端を最初の画に戻し、Web上のループ境界を滑らかにします。
            var loop = comp.layers.add(footage[0]);
            loop.name = 'LOOP_RETURN';
            loop.inPoint = duration - 0.6;
            loop.outPoint = duration;
            var loopScale = Math.max(width / footage[0].width, height / footage[0].height) * 112;
            loop.property('ADBE Transform Group').property('ADBE Scale').setValue([loopScale, loopScale]);
            loop.property('ADBE Transform Group').property('ADBE Position').setValue([width / 2 - width * 0.025, height / 2 + height * 0.015]);
            animate(loop.property('ADBE Transform Group').property('ADBE Opacity'), [duration - 0.6, duration], [0, 100]);

            // 薄い光のラインとフレームで、写真の色を保ったまま動きを加えます。
            var line = comp.layers.addSolid(blue, 'BLUE_LIGHT_TRACE', width, height, 1, duration);
            maskRectangle(line, 0, 0, 2, height);
            line.blendingMode = BlendingMode.ADD;
            animate(line.property('ADBE Transform Group').property('ADBE Position'), [0, 3, 6, 9, 12, 15, 18], [[-width * 0.5, height / 2], [width * 1.5, height / 2], [-width * 0.5, height / 2], [width * 1.5, height / 2], [-width * 0.5, height / 2], [width * 1.5, height / 2], [-width * 0.5, height / 2]]);
            line.property('ADBE Transform Group').property('ADBE Opacity').setValue(22);
            line.motionBlur = true;
            var shade = comp.layers.addSolid([0.025,0.04,0.07], 'EDITORIAL_TONE', width, height, 1, duration);
            shade.property('ADBE Transform Group').property('ADBE Opacity').setValue(7);
            var marker = new MarkerValue('Web hero / silent / 18s loop / replace images in SHOTS');
            comp.markerProperty.setValueAtTime(0, marker);

            var queue = app.project.renderQueue.items.add(comp);
            var output = queue.outputModule(1);
            var templates = output.templates;
            var selected = '';
            for (var t = 0; t < templates.length; t++) {
                if (/H.264.*15|H.264.*Mbps|H.264.*Match|H.264/.test(templates[t])) { selected = templates[t]; break; }
            }
            if (selected) output.applyTemplate(selected);
            output.file = new File(destination.fsName + '/' + label + (selected ? '.mp4' : '.avi'));
            return comp;
        }
        var desktop = createComposition('hero-desktop-ae', 1280, 720);
        createComposition('hero-mobile-ae', 720, 1280);
        app.project.save(projectFile);
        desktop.openInViewer();
        app.endUndoGroup();
        alert('AEプロジェクトを保存しました。レンダーキューには横・縦の2本を登録済みです。\n' + projectFile.fsName);
    } catch (error) {
        app.endUndoGroup();
        alert('制作スクリプトでエラーが発生しました。\n' + error.toString() + '\n行: ' + error.line);
    }
})();
