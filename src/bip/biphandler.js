
var bipconsts = require('./bipconsts');
var Fdt = require('./bipfdt');
var Bdt = require('./bipbdt');
var Address = require('./bipaddress');
var bipEvents = require('./events');


function handle_bdt(op, event, bpb) {

    if (bpb.length % Bdt.size()) {
        return;
    }

    var bdt = Bdt.pull(bpb);
    op.emit(event, bpb, bdt);
}

function handle_result(ops, bpb) {

    var result_code = bpb.pullUInt16();
    ops.emit(bipEvents.result, bpb, result_code);
}

function handle_bdt_write(ops, bpb) {

    handle_bdt(ops, bipEvents.bdtWrite, bpb);
}

function handle_bdt_read(ops, bpb) {

    ops.emit(bipEvents.bdtRead, bpb);
}

function handle_bdt_read_ack(ops, bpb) {

    handle_bdt(ops, bipEvents.bdtReadACK, bpb);
}

function handle_npdu_fwd(ops, bpb) {

    var source = Address.pull(bpb);
    ops.emit(bipEvents.npduForward, bpb, source);
}

function handle_fd_register(ops, bpb) {

    var time_to_live = bpb.pullUInt16();
    ops.emit(bipEvents.fdRegister, bpb, time_to_live);
}

function handle_fdt_read(ops, bpb) {

    ops.emit(bipEvents.bip_fdt_read, bpb);
}

function handle_fdt_read_ack(ops, bpb) {

    if (bpb.length % Fdt.size()) {
        return;
    }
    var fdt = Fdt.pull(bpb);
    ops.emit(bipEvents.fdtReadAck, bpb, fdt);
}

function handle_fd_delete(ops, bpb) {

    var endpoint = Address.pull(bpb);
    ops.emit(bipEvents.fdDelete, bpb, endpoint);
}

function handle_npdu_distribute_bcast(ops, bpb) {

    ops.emit(bipEvents.npduBroadcastDistribute, bpb);
}

function handle_npdu_unicast(ops, bpb) {

    ops.emit(bipEvents.npduUnicast, bpb);
}

function handle_npdu_bcast(ops, bpb) {

    ops.emit(bipEvents.npduBroadcast, bpb);
}

function handle_secure(ops, bpb) {

    ops.emit(bipEvents.secure, bpb);
}


var _handlers = [
    handle_result,
    handle_bdt_write,
    handle_bdt_read,
    handle_bdt_read_ack,
    handle_npdu_fwd,
    handle_fd_register,
    handle_fdt_read,
    handle_fdt_read_ack,
    handle_fd_delete,
    handle_npdu_distribute_bcast,
    handle_npdu_unicast,
    handle_npdu_bcast,
    handle_secure
];


function bip_message(ops, bpb) {

    var len = bpb.length;
    var type = bpb.pullUInt8();
    var command = bpb.pullUInt8();
    var size = bpb.pullUInt16();

    if (type != bipconsts.MESSAGE_TYPE) {
        ops.emit(bipEvents.invalidType, type);
    }

    if (size > len) {
        ops.emit(bipEvents.bufferUnderflow);
    }

    if (size < len) {
        // remove padding
        bpb.trim(size - (bpb.length - len));
    }

    if (command >= _handlers.length) {
        ops.emit(bipEvents.unknownCommand, command);
    }

    if (_handlers[command]) {
        _handlers[command](ops, bpb);
    }

    return 0;
}


module.exports = bip_message;


