

var iprex = /(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?::(\d+)?)?/;


function fromBuffer(buffer, offset) {

    offset = offset || 0;
    return [buffer[offset], buffer[offset + 1], buffer[offset + 2], buffer[offset + 3]].join('.');
}

function fromInt(value) {

    return [((value >> 24) & 0xFF), ((value >> 16) & 0xFF), ((value >> 8) & 0xFF), ((value >> 0) & 0xFF)].join('.');
}

function toNumber(v) {

    return Number.parseInt(v, 10);
}

function isByte(v) {

    return v >= 0 && v <= 255;
}


function fromString(address) {

    var m = iprex.exec(address);
    var a = m && m.slice(1, 5).map(toNumber);

    if (a && a.every(isByte)) {
        return Buffer.from(a);
    }
}

exports.from = function () {

    if (typeof arguments[0] === 'number') {

    }

    if (arguments[0] instanceof Buffer || arguments[0] instanceof Array) {
        return fromBuffer(arguments[0], arguments[1] || 0);
    }

};

exports.toBuffer = function (address) {

    if (typeof arguments[0] === 'string') {
        return fromString(arguments[0])
    }
};


