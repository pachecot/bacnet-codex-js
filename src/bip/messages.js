

var BIPAddress = require('./bipaddress');
var bipconsts = require('./bipconsts');

var BIP_ADDRESS_SIZE = BIPAddress.size();
var BIP_HEADER_SIZE = 4;
var OFFSET_LENGTH = 2;



function bip_reset_length(bpb) {
    bpb.putUInt16BE(bpb.length, bpb.link_header() + OFFSET_LENGTH);
}



function put_bip_header(bpb, cmd) {

    assert(bpb.tailroom() >= BIP_HEADER_SIZE);

    bpb.reset_link_header(bpb);
    bpb.putUInt8(bipconsts.MESSAGE_TYPE);
    bpb.putUInt8(cmd);
    bpb.putUInt16(BIP_HEADER_SIZE);

    return bpb;
}


function push_bip_header(bpb, cmd) {

    var size = bpb.length + BIP_HEADER_SIZE;

    assert(bpb.headroom() >= BIP_HEADER_SIZE);

    bpb.pushUInt16(size);
    bpb.pushUInt8(cmd);
    bpb.pushUInt8(bipconsts.MESSAGE_TYPE);

    bpb.reset_link_header(bpb);

    return bpb;
}

exports.result = function (bpb, result_code) {

    if (bpb.tailroom() < BIP_HEADER_SIZE + sizeof(uint16_t)) {
        return null;
    }

    put_bip_header(bpb, bipconsts.commands.RESULT);
    bpb.putUInt16(result_code);
    bip_reset_length(bpb);
    return bpb;
};


exports.bdt_write = function (bpb, bdt) {

    if (bpb.tailroom() < BIP_HEADER_SIZE + bdt.size) {
        return null;
    }

    put_bip_header(bpb, bipconsts.commands.BDT_WRITE);
    bdt.data.copy(bpb, bpb.put(bdt.size), 0, bdt.size);
    bip_reset_length(bpb);
    return bpb;
}


exports.bdt_read = function (bpb) {

    if (bpb.tailroom() < BIP_HEADER_SIZE) {
        return null;
    }

    return put_bip_header(bpb, bipconsts.commands.BDT_READ);
}


exports.bdt_read_ack = function (bpb, bdt) {

    if (bpb.tailroom() < BIP_HEADER_SIZE + bdt.size) {
        return null;
    }

    put_bip_header(bpb, bipconsts.commands.BDT_READ_ACK);
    bdt.data.copy(bpb, bpb.put(bdt.size), 0, bdt.size);
    bip_reset_length(bpb);
    return bpb;
}


exports.npdu_fwd = function (source, bpb) {

    if (bpb.headroom() < BIP_HEADER_SIZE + BIP_ADDRESS_SIZE) {
        return null;
    }
    source.data.copy(bpb, bpb.push(BIP_ADDRESS_SIZE));
    push_bip_header(bpb, bipconsts.commands.NPDU_FWD);
    return bpb;
}


exports.fd_register = function (bpb, time_to_live) {

    if (bpb.tailroom() < BIP_HEADER_SIZE + 2) {
        return null;
    }

    put_bip_header(bpb, bipconsts.commands.FD_REGISTER);
    bpb.putUInt16(time_to_live);
    bip_reset_length(bpb);
    return bpb;
}


exports.fdt_read = function (bpb) {

    if (bpb.tailroom() < BIP_HEADER_SIZE) {
        return null;
    }

    return put_bip_header(bpb, bipconsts.commands.FDT_READ);
}


exports.fdt_read_ack = function (bpb, fdt) {

    if (bpb.tailroom() < (BIP_HEADER_SIZE + fdt.size)) {
        return null;
    }

    put_bip_header(bpb, bipconsts.commands.FDT_READ_ACK);
    fdt.data.copy(bpb, bpb.put(fdt.size()), 0, fdt.size);
    bip_reset_length(bpb);
    return bpb;
}

exports.fd_delete = function (bpb, endpoint) {

    if (bpb.tailroom() < BIP_HEADER_SIZE + BIP_ADDRESS_SIZE) {
        return null;
    }

    put_bip_header(bpb, bipconsts.commands.FD_DELETE);
    endpoint.data.copy(bpb, bpb.put(BIP_ADDRESS_SIZE), 0, BIP_ADDRESS_SIZE);
    bip_reset_length(bpb);
    return bpb;
};


exports.npdu_distribute_bcast = function (bpb) {

    if (bpb.headroom() < BIP_HEADER_SIZE) {
        return null;
    }
    push_bip_header(bpb, bipconsts.commands.NPDU_DIST_BCAST);
    return bpb;
};


exports.npdu_unicast = function (bpb) {

    if (bpb.headroom() < BIP_HEADER_SIZE) {
        return null;
    }

    push_bip_header(bpb, bipconsts.commands.NPDU_UNICAST);
    return bpb;
};


exports.npdu_bcast = function (bpb) {

    if (bpb.headroom() < BIP_HEADER_SIZE) {
        return null;
    }

    push_bip_header(bpb, bipconsts.commands.NPDU_BCAST);
    return bpb;
};


exports.secure = function (bpb) {

    if (bpb.headroom() < BIP_HEADER_SIZE) {
        return null;
    }

    push_bip_header(bpb, bipconsts.commands.SECURE);
    return bpb;
};

